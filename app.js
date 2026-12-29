const express = require('express');
const { ObjectId } = require('mongodb');
const app = express();
app.use(express.json({limit:'16kb'}));
app.get('/api/health', (_,res)=>res.json({status:'ok'}));
app.get('/', (_,res)=>res.json({service:'Perch',health:'/api/health',feed:'/api/posts'}));

const route = fn => async (req,res,next)=>{
  try {
    if (!app.locals.posts) return res.status(503).json({error:'Database offline'});
    if (req.params.id && !ObjectId.isValid(req.params.id)) return res.sendStatus(400);
    await fn(req,res,app.locals.posts,{_id:new ObjectId(req.params.id)});
  } catch(err){ next(err); }
};
function fields(req,res,next){
  const {title,content}=req.body || {};
  if ([title,content].some((s,i)=>typeof s!=='string'|| !s.trim() || s.length>[80,500][i]))
    return res.status(400).json({error:'Enter a title and message within the limits.'});
  req.post={title:title.trim(),content:content.trim()};
  next();
}
app.get('/api/posts',route(async (_,res,posts)=>{
  res.json(await posts.find().sort({_id:-1}).toArray());
}));
app.post('/api/posts',fields,route(async (req,res,posts)=>{
  const post={...req.post,likes:0,createdAt:new Date()};
  await posts.insertOne(post);
  res.status(201).json(post);
}));
app.get('/api/posts/:id',route(async (_,res,posts,key)=>{
  const item=await posts.findOne(key);
  item ? res.json(item) : res.sendStatus(404);
}));
const update = change=>route(async (req,res,posts,key)=>{
  const item=await posts.findOneAndUpdate(key,change(req),{returnDocument:'after'});
  item ? res.json(item) : res.sendStatus(404);
});
app.put('/api/posts/:id',fields,update(req=>({$set:req.post})));
app.post('/api/posts/:id/like',update(()=>({$inc:{likes:1}})));
app.delete('/api/posts/:id',route(async (_,res,posts,key)=>{
  res.sendStatus((await posts.deleteOne(key)).deletedCount ? 204 : 404);
}));
module.exports=app;
