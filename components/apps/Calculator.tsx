'use client';

import React, { useState } from 'react';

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

  const btnBase = "flex items-center justify-center text-sm font-semibold rounded-xl transition-all duration-100 active:translate-y-[1px] active:shadow-none select-none";
  
  const numBtn = `${btnBase} hover:bg-white/[0.06]`;
  const opBtn = `${btnBase} hover:bg-white/[0.06]`;
  
  return (
    <div className="h-full flex flex-col items-center justify-center p-6">
      <div 
        className="w-full max-w-[280px] rounded-2xl p-5"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--glass-border)' }}
      >
        {/* Display */}
        <div className="text-right mb-5 px-1">
          <p className="text-[10px] font-semibold h-4 truncate" style={{ color: 'var(--text-ghost)' }}>
            {equation}
          </p>
          <h2 
            className="text-4xl font-bold tracking-tight truncate mt-1"
            style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}
          >
            {display}
          </h2>
        </div>
        
        {/* Buttons */}
        <div className="grid grid-cols-4 gap-1.5">
          {/* Row 1: C / * - */}
          {['C', '/', '*', '-'].map((op) => (
            <button 
              key={op} 
              onClick={() => op === 'C' ? handleClear() : handleOperator(op)}
              className={`${opBtn} w-full h-[52px]`}
              style={{ 
                background: 'var(--surface-3)',
                color: 'var(--accent-primary)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
              }}
            >
              {op}
            </button>
          ))}

          {/* Row 2: 7 8 9 + */}
          {[7, 8, 9].map((val) => (
            <button 
              key={val} 
              onClick={() => handleInput(val.toString())}
              className={`${numBtn} w-full h-[52px]`}
              style={{ 
                background: 'rgba(255,255,255,0.03)',
                color: 'var(--text-primary)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
              }}
            >
              {val}
            </button>
          ))}
          <button 
            onClick={() => handleOperator('+')}
            className={`${opBtn} w-full h-[108px] row-span-2`}
            style={{ 
              background: 'var(--surface-3)',
              color: 'var(--accent-primary)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
            }}
          >
            +
          </button>

          {/* Row 3: 4 5 6 */}
          {[4, 5, 6].map((val) => (
            <button 
              key={val} 
              onClick={() => handleInput(val.toString())}
              className={`${numBtn} w-full h-[52px]`}
              style={{ 
                background: 'rgba(255,255,255,0.03)',
                color: 'var(--text-primary)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
              }}
            >
              {val}
            </button>
          ))}

          {/* Row 4: 1 2 3 = */}
          {[1, 2, 3].map((val) => (
            <button 
              key={val} 
              onClick={() => handleInput(val.toString())}
              className={`${numBtn} w-full h-[52px]`}
              style={{ 
                background: 'rgba(255,255,255,0.03)',
                color: 'var(--text-primary)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
              }}
            >
              {val}
            </button>
          ))}
          <button 
            onClick={handleEqual}
            className={`${btnBase} w-full h-[108px] row-span-2`}
            style={{ 
              background: 'var(--accent-primary)',
              color: 'white',
              boxShadow: '0 2px 8px var(--accent-primary-glow), 0 1px 2px rgba(0,0,0,0.2)',
            }}
          >
            =
          </button>

          {/* Row 5: 0 . */}
          <button 
            onClick={() => handleInput('0')}
            className={`${numBtn} w-full h-[52px] col-span-2`}
            style={{ 
              background: 'rgba(255,255,255,0.03)',
              color: 'var(--text-primary)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
            }}
          >
            0
          </button>
          <button 
            onClick={() => handleInput('.')}
            className={`${numBtn} w-full h-[52px]`}
            style={{ 
              background: 'rgba(255,255,255,0.03)',
              color: 'var(--text-primary)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
            }}
          >
            .
          </button>
        </div>
      </div>
    </div>
  );
}
