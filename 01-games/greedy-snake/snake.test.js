const test=require('node:test')
const assert=require('node:assert/strict')
const Snake=require('./snake')
test('apple grows the snake and respawns off the body',()=>{
  const s=new Snake()
  for(let i=0;i<6;i++)assert.equal(s.step(),'move')
  assert.equal(s.step(),'eat')
  assert.equal(s.body.length,10)
  assert.equal(s.score,1)
  assert.ok(!s.body.some(p=>String(p)===String(s.food)))
})
test('all four edges wrap',()=>{
  for(const [dir,head,target] of [
    [[1,0],[23,7],[0,7]],[[-1,0],[0,7],[23,7]],
    [[0,-1],[4,0],[4,15]],[[0,1],[4,15],[4,0]]]){
    const s=new Snake()
    s.dir=dir;s.body=[head];s.step()
    assert.deepEqual(s.body[0],target)
  }
})
test('biting even the last tail segment ends the game',()=>{
  const s=new Snake()
  s.body=[[1,1],[0,1],[0,0],[1,0]]
  s.turn(0,-1)
  assert.equal(s.step(),'lost')
})
test('reversals are ignored and queued turns can hit the body',()=>{
  const s=new Snake()
  s.turn(-1,0);s.turn(0,1);s.turn(-1,0)
  s.step();assert.deepEqual(s.body[0],[10,8])
  s.step();s.turn(0,-1)
  assert.equal(s.step(),'lost')
})
test('last apple clears the board',()=>{
  const s=new Snake()
  s.body=Array.from({length:383},(_,i)=>[i%24,Math.floor(i/24)])
  s.body.reverse();s.food=[23,15]
  assert.equal(s.step(),'won')
  assert.equal(s.food,null)
})
