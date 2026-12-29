const express=require('express');
const app=express();
app.use(express.json());
app.use('/api',async(req,res)=>{
  try{
    const upstream=await fetch((process.env.API_URL||'http://localhost:5000').replace(/\/$/,'')+req.originalUrl,{
      method:req.method,headers:{'Content-Type':'application/json'},
      body:['POST','PUT'].includes(req.method)?JSON.stringify(req.body):undefined
    });
    res.status(upstream.status).type(upstream.headers.get('content-type')||'text/plain').send(await upstream.text());
  } catch { res.sendStatus(502); }
});
for(const lib of ['react','react-dom'])
  app.get('/'+lib+'.js',(_,res)=>res.sendFile(__dirname+'/node_modules/'+lib+'/umd/'+lib+'.production.min.js'));
app.get('/',(_,res)=>res.sendFile(__dirname+'/index.html'));
app.listen(process.env.PORT||3000,'0.0.0.0');
