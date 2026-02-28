// ============================================================
// tokenizer.js — BPE-like token approximation
// ============================================================
const Tokenizer = {
  // Approximate token count using BPE-like heuristics
  countTokens(text, encoding = 'o200k_base') {
    if (!text) return { count: 0, tokens: [] };
    
    // Different encodings have slightly different ratios
    const ratios = {
      'o200k_base': 3.8,  // OpenAI GPT-4 family
      'claude':     3.5,  // Anthropic Claude family
      'gemini':     3.7,  // Google Gemini
      'deepseek':   3.6,  // DeepSeek
      'grok':       3.7   // xAI Grok
    };
    
    const ratio = ratios[encoding] || 3.7;
    const tokens = this._tokenize(text, ratio);
    
    return {
      count: tokens.length,
      tokens: tokens,
      chars: text.length,
      words: text.split(/\s+/).filter(Boolean).length,
      lines: text.split('\n').length,
      ratio: (text.length / tokens.length).toFixed(2)
    };
  },
  
  _tokenize(text, ratio) {
    const tokens = [];
    let i = 0;
    
    while (i < text.length) {
      // Try to match common patterns
      let matched = false;
      
      // Whitespace + word (common BPE merge)
      if (i > 0 && /\s/.test(text[i])) {
        const wsMatch = text.slice(i).match(/^(\s+)(\w+)/);
        if (wsMatch) {
          const chunk = wsMatch[0];
          if (chunk.length <= ratio * 1.5) {
            tokens.push({ text: chunk, start: i, end: i + chunk.length });
            i += chunk.length;
            matched = true;
          }
        }
      }
      
      if (!matched) {
        // Word tokens
        const wordMatch = text.slice(i).match(/^\w+/);
        if (wordMatch) {
          const word = wordMatch[0];
          if (word.length <= ratio) {
            tokens.push({ text: word, start: i, end: i + word.length });
            i += word.length;
          } else {
            // Split long words into subword tokens
            let j = 0;
            while (j < word.length) {
              const len = Math.min(Math.round(ratio), word.length - j);
              const sub = word.slice(j, j + len);
              tokens.push({ text: sub, start: i + j, end: i + j + len });
              j += len;
            }
            i += word.length;
          }
          matched = true;
        }
      }
      
      if (!matched) {
        // Punctuation and special chars
        const specialMatch = text.slice(i).match(/^[^\w\s]+/);
        if (specialMatch) {
          const sp = specialMatch[0];
          for (let c = 0; c < sp.length; c++) {
            tokens.push({ text: sp[c], start: i + c, end: i + c + 1 });
          }
          i += sp.length;
        } else {
          // Single character fallback
          tokens.push({ text: text[i], start: i, end: i + 1 });
          i++;
        }
      }
    }
    
    return tokens;
  },
  
  // Calculate cost
  calcCost(inputTokens, outputTokens, model) {
    const inCost  = (inputTokens / 1_000_000) * model.input;
    const outCost = (outputTokens / 1_000_000) * model.output;
    return { input: inCost, output: outCost, total: inCost + outCost };
  },
  
  // Format cost
  fmtCost(val) {
    if (val < 0.0001) return '$' + val.toExponential(2);
    if (val < 0.01) return '$' + val.toFixed(6);
    if (val < 1) return '$' + val.toFixed(4);
    return '$' + val.toFixed(2);
  },
  
  // Format number
  fmtNum(n) {
    return n.toLocaleString('tr-TR');
  }
};
