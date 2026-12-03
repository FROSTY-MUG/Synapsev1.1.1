'use client';

import React, { useState } from 'react';
import { PieChart, Calculator as CalcIcon } from 'lucide-react';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleInput = (val: string) => {
    if (display === '0') {
      setDisplay(val);
    } else {
      setDisplay(display + val);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleEqual = () => {
    try {
      const expr = (equation + display).replace(/\s+/g, '');
      if (!/^[0-9+\-*/%.()]+$/.test(expr)) {
        setDisplay('Error');
        return;
      }
      // Safe recursive-descent arithmetic evaluator (no eval)
      let pos = 0;
      const parseExpr = (): number => {
        let left = parseTerm();
        while (pos < expr.length && (expr[pos] === '+' || expr[pos] === '-')) {
          const op = expr[pos++];
          const right = parseTerm();
          left = op === '+' ? left + right : left - right;
        }
        return left;
      };
      const parseTerm = (): number => {
        let left = parseFactor();
        while (pos < expr.length && (expr[pos] === '*' || expr[pos] === '/' || expr[pos] === '%')) {
          const op = expr[pos++];
          const right = parseFactor();
          if ((op === '/' || op === '%') && right === 0) throw new Error('Div0');
          left = op === '*' ? left * right : op === '/' ? left / right : left % right;
        }
        return left;
      };
      const parseFactor = (): number => {
        if (expr[pos] === '+') { pos++; return parseFactor(); }
        if (expr[pos] === '-') { pos++; return -parseFactor(); }
        if (expr[pos] === '(') {
          pos++;
          const val = parseExpr();
          if (expr[pos] !== ')') throw new Error('Paren');
          pos++;
          return val;
        }
        const start = pos;
        while (pos < expr.length && /[0-9.]/.test(expr[pos])) pos++;
        if (start === pos) throw new Error('Num');
        const num = Number(expr.slice(start, pos));
        if (!Number.isFinite(num)) throw new Error('NaN');
        return num;
      };
      const result = parseExpr();
      if (pos !== expr.length || !Number.isFinite(result)) {
        setDisplay('Error');
        return;
      }
      setDisplay(String(Number(result.toFixed(10))));
      setEquation('');
    } catch {
      setDisplay('Error');
    }
  };

  return (
    <div className="h-full bg-transparent text-white font-sans flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-xs bg-zinc-900/50 border border-white/10 rounded-3xl p-6 shadow-2xl">
        <div className="text-right mb-6">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest h-4">{equation}</p>
          <h2 className="text-4xl font-black tracking-tighter truncate">{display}</h2>
        </div>
        
        <div className="grid grid-cols-4 gap-2">
          {['C', '/', '*', '-'].map((op, i) => (
            <button 
              key={i} 
              onClick={() => op === 'C' ? handleClear() : handleOperator(op)}
              className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors text-emerald-500"
            >
              {op}
            </button>
          ))}
          {[7, 8, 9].map((val, i) => (
            <button 
              key={i} 
              onClick={() => handleInput(val.toString())}
              className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors"
            >
              {val}
            </button>
          ))}
          <button 
            onClick={() => handleOperator('+')}
            className="w-14 h-[120px] bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors text-emerald-500 row-span-2"
          >
            +
          </button>
          {[4, 5, 6].map((val, i) => (
            <button 
              key={i} 
              onClick={() => handleInput(val.toString())}
              className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors"
            >
              {val}
            </button>
          ))}
          {[1, 2, 3].map((val, i) => (
            <button 
              key={i} 
              onClick={() => handleInput(val.toString())}
              className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors"
            >
              {val}
            </button>
          ))}
          <button 
            onClick={handleEqual}
            className="w-14 h-[120px] rounded-2xl flex items-center justify-center text-sm font-bold transition-colors bg-emerald-500 text-black hover:bg-emerald-400 row-span-2"
          >
            =
          </button>
          <button 
            onClick={() => handleInput('0')}
            className="w-full h-14 bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors col-span-2"
          >
            0
          </button>
          <button 
            onClick={() => handleInput('.')}
            className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-sm font-bold hover:bg-white/10 transition-colors"
          >
            .
          </button>
        </div>
      </div>
    </div>
  );
}
