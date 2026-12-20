import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import type { LanguageId } from '../content/types';

/** Vector flags for each learning language (Persian uses the Lion-and-Sun motif). */
export function CountryFlag({ id, width = 52 }: { id: LanguageId; width?: number }) {
  const common = { width, height: (width * 2) / 3, viewBox: '0 0 60 40' };
  return <Svg {...common}>
    {id==='en' && <><Rect width="60" height="40" fill="#012169"/><Path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="9"/><Path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3.5"/><Path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="13"/><Path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7"/></>}
    {id==='it' && <><Rect width="20" height="40" fill="#009246"/><Rect x="20" width="20" height="40" fill="#fff"/><Rect x="40" width="20" height="40" fill="#CE2B37"/></>}
    {id==='ar' && <><Rect width="60" height="40" fill="#006C35"/><Path d="M12 25H48" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"/><Path d="M17 15Q29 11 42 15" stroke="#fff" strokeWidth="1.5" fill="none"/></>}
    {id==='es' && <><Rect width="60" height="10" fill="#AA151B"/><Rect y="10" width="60" height="20" fill="#F1BF00"/><Rect y="30" width="60" height="10" fill="#AA151B"/><Rect x="15" y="15" width="5" height="10" fill="#AA151B"/></>}
    {id==='de' && <><Rect width="60" height="13.34" fill="#000"/><Rect y="13.33" width="60" height="13.34" fill="#DD0000"/><Rect y="26.66" width="60" height="13.34" fill="#FFCE00"/></>}
    {id==='fa' && <><Rect width="60" height="13.33" fill="#239F40"/><Rect y="13.33" width="60" height="13.34" fill="#fff"/><Rect y="26.67" width="60" height="13.33" fill="#DA0000"/>
      <Circle cx="37" cy="15.5" r="7.5" fill="#D6A43A"/>
      {Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return <Line key={i} x1={37+8*Math.cos(a)} y1={15.5+8*Math.sin(a)} x2={37+10*Math.cos(a)} y2={15.5+10*Math.sin(a)} stroke="#D6A43A" strokeWidth="1.1"/>})}
      <Path d="M8 27L13 23L20 23L24 19L29 20L33 23L30 26L26 25L24 31L21 31L20 27L17 32L14 31L14 27L10 29Z" fill="#D6A43A"/>
      <Path d="M22 21Q19 17 22 14Q26 10 29 15L31 19L28 22Z" fill="#D6A43A"/>
      <Path d="M8 13L8 30M5 18H11" stroke="#D6A43A" strokeWidth="1.7" fill="none"/>
    </>}
    {id==='fr' && <><Rect width="20" height="40" fill="#002395"/><Rect x="20" width="20" height="40" fill="#fff"/><Rect x="40" width="20" height="40" fill="#ED2939"/></>}
    {id==='el' && <><Rect width="60" height="40" fill="#fff"/>{[0,8,16,24,32].map(y=><Rect key={y} y={y} width="60" height="4" fill="#0D5EAF"/>)}<Rect width="22" height="22" fill="#0D5EAF"/><Path d="M11 0V22M0 11H22" stroke="#fff" strokeWidth="4"/></>}
    {id==='zh' && <><Rect width="60" height="40" fill="#DE2910"/><Polygon points="13,4 15,10 21,10 16,14 18,20 13,16 8,20 10,14 5,10 11,10" fill="#FFDE00"/><Circle cx="25" cy="8" r="1.5" fill="#FFDE00"/><Circle cx="29" cy="15" r="1.5" fill="#FFDE00"/><Circle cx="26" cy="24" r="1.5" fill="#FFDE00"/></>}
    {id==='hi' && <><Rect width="60" height="13.33" fill="#FF9933"/><Rect y="13.33" width="60" height="13.34" fill="#fff"/><Rect y="26.67" width="60" height="13.33" fill="#138808"/><Circle cx="30" cy="20" r="6" fill="none" stroke="#000080" strokeWidth="1.3"/>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <Line key={i} x1={30+1*Math.cos(a)} y1={20+1*Math.sin(a)} x2={30+5.5*Math.cos(a)} y2={20+5.5*Math.sin(a)} stroke="#000080" strokeWidth=".65"/>})}</>}
  </Svg>;
}
