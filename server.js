const app=require('./app');
const {MongoClient}=require('mongodb');
async function start(){
  if(process.env.MONGO_URI){
    const client=await MongoClient.connect(process.env.MONGO_URI);
    app.locals.posts=client.db('perch').collection('posts');
  } else console.warn('MONGO_URI missing. Only health and service information available.');
  app.listen(process.env.PORT||5000,'0.0.0.0',()=>console.log('Perch listening'));
}
start().catch(()=>{console.error('MongoDB connection failed');process.exit(1)});
