import {alpha, COLORS} from '../../theme';
import {box, mono, motion, ramp} from './motion';

export function KeywordCard({mark}: {mark: number}) {
  return <div style={{...box(0,0,1240,380), borderRadius:28, background:COLORS.canvas, color:COLORS.ink,
    boxShadow:`0 36px 80px ${alpha(COLORS.ink,.72)}`}}>
    <div style={{...box(48,32),fontFamily:mono, fontWeight:700,fontSize:22,letterSpacing:2}}>KEY POINT · 重点词句</div>
    <div style={{...box(455,100,330,178), display:'grid', placeItems:'center'}}>
      <div style={{...box(0,96,330 * mark,54), background:alpha(COLORS.accent,.36),
        clipPath:'polygon(3% 2%, 100% 0, 97% 94%, 0 100%)'}}>
        <i style={{position:'absolute',right:3,top:0,bottom:0,width:10,rotate:'12deg',
          background:alpha(COLORS.accent,.38),opacity:Math.min(1,(1-mark)*10)}}/>
      </div>
      <b style={{position:'relative', fontSize:132, fontWeight:900,lineHeight:1.12}}>节奏</b>
    </div>
  </div>;
}

export function Keyword({f}: {f:number}) {
  const focus = motion(f,100,40);
  const scan = ramp(f,138,166);
  const paper = motion(f,162,34,true);
  return <div style={{...box(0,0,1920,815),overflow:'hidden',opacity:1-ramp(f,268,282), translate:`0 ${-40 * ramp(f,268,282)}px`}}>
    <div style={{...box(780,286,360,188), display:'grid', placeItems:'center', fontSize:128,fontWeight:900,
      opacity:ramp(f,100,109)*(1-ramp(f,162,168))}}>
      节奏
      {[0,1,2,3].map(i => <i key={i} style={{position:'absolute',[i%2?'right':'left']:-850*(1-focus),
        [i<2?'top':'bottom']:-510*(1-focus),width:38,height:38,borderStyle:'solid',borderColor:COLORS.paper,
        borderWidth:[i<2?4:0,i%2?4:0,i>=2?4:0,i%2?0:4].map(n=>n+'px').join(' ')}}/>)}
      <div style={{...box(0,188*scan-28,360,28),opacity:Math.min(1,scan*12,(1-scan)*12),
        borderBottom:`3px solid ${COLORS.accent}`,background:`linear-gradient(0deg,${alpha(COLORS.accent,.4)},${alpha(COLORS.accent,0)})`}}/>
    </div>
    {f>=162 && <div style={{...box(340,190,1240,380),scale:`${.29+.71*paper} ${.49+.51*paper}`,
      rotate:`${-1.6*paper}deg`,opacity:ramp(f,162,166)}}><KeywordCard mark={ramp(f,194,242)}/></div>}
  </div>;
}
