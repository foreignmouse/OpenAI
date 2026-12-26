class Snake {
  constructor(){
    this.body=[[10,7],[9,7],[8,7],[7,7],[7,8],[7,9],[6,9],[5,9],[4,9]]
    this.food=[17,7]
    this.dir=[1,0]
    this.turns=[]
    this.score=0
  }
  turn(x,y){
    const [a,b]=this.turns.at(-1)||this.dir
    if(this.turns.length<2 && a*x+b*y===0) this.turns.push([x,y])
  }
  step(){
    this.dir=this.turns.shift()||this.dir
    const [a,b]=this.body[0]
    const x=(a+this.dir[0]+24)%24,y=(b+this.dir[1]+16)%16
    if(this.body.some(([i,j])=>x===i&&y===j)) return 'lost'
    this.body.unshift([x,y])
    if(x!==this.food[0]||y!==this.food[1]){
      this.body.pop()
      return 'move'
    }
    this.score++
    const occupied=new Set(this.body.map(([i,j])=>j*24+i))
    const free=Array.from({length:384},(_,i)=>i).filter(i=>!occupied.has(i))
    if(!free.length){this.food=null;return 'won'}
    const id=free[Math.floor(Math.random()*free.length)]
    this.food=[id%24,Math.floor(id/24)]
    return 'eat'
  }
}
if(typeof module!=='undefined') module.exports=Snake
