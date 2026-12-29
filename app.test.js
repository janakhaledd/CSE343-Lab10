const request=require('supertest');
const app=require('./app');

test('GET /api/health returns ok', async ()=>{
  const res=await request(app).get('/api/health');
  expect(res.statusCode).toBe(503);
  expect(res.body).toEqual({status:'ok'});
});
test('Reject an empty post',()=>request(app).post('/api/posts').send({title:' '}).expect(400));
test('Report missing database',()=>request(app).get('/api/posts').expect(503));
