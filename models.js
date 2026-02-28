// ============================================================
// models.js — 5 Provider, 22 Model (Şubat 2026 fiyatları)
// ============================================================
const PROVIDERS = {
  openai: {
    name: 'OpenAI',
    icon: '🟢',
    color: '#10a37f',
    models: {
      'gpt-4.1':       { name: 'GPT-4.1',       input: 2.00,  output: 8.00,  ctx: 1048576, enc: 'o200k_base' },
      'gpt-4.1-mini':  { name: 'GPT-4.1 Mini',  input: 0.40,  output: 1.60,  ctx: 1048576, enc: 'o200k_base' },
      'gpt-4.1-nano':  { name: 'GPT-4.1 Nano',  input: 0.10,  output: 0.40,  ctx: 1048576, enc: 'o200k_base' },
      'gpt-4o':        { name: 'GPT-4o',         input: 2.50,  output: 10.00, ctx: 128000,  enc: 'o200k_base' },
      'gpt-4o-mini':   { name: 'GPT-4o Mini',    input: 0.15,  output: 0.60,  ctx: 128000,  enc: 'o200k_base' },
      'o3':            { name: 'o3',              input: 10.00, output: 40.00, ctx: 200000,  enc: 'o200k_base' },
      'o3-mini':       { name: 'o3 Mini',         input: 1.10,  output: 4.40,  ctx: 200000,  enc: 'o200k_base' },
      'o4-mini':       { name: 'o4 Mini',         input: 1.10,  output: 4.40,  ctx: 200000,  enc: 'o200k_base' }
    }
  },
  anthropic: {
    name: 'Anthropic',
    icon: '🟤',
    color: '#d4a574',
    models: {
      'opus-4.5':   { name: 'Claude Opus 4.5',   input: 15.00, output: 75.00, ctx: 200000, enc: 'claude' },
      'sonnet-4.5': { name: 'Claude Sonnet 4.5',  input: 3.00,  output: 15.00, ctx: 200000, enc: 'claude' },
      'haiku-4.5':  { name: 'Claude Haiku 4.5',   input: 0.80,  output: 4.00,  ctx: 200000, enc: 'claude' },
      'opus-4':     { name: 'Claude Opus 4',       input: 15.00, output: 75.00, ctx: 200000, enc: 'claude' },
      'sonnet-4':   { name: 'Claude Sonnet 4',     input: 3.00,  output: 15.00, ctx: 200000, enc: 'claude' },
      'haiku-3.5':  { name: 'Claude Haiku 3.5',    input: 0.80,  output: 4.00,  ctx: 200000, enc: 'claude' }
    }
  },
  google: {
    name: 'Google',
    icon: '🔵',
    color: '#4285f4',
    models: {
      'gemini-2.5-pro':        { name: 'Gemini 2.5 Pro',        input: 1.25,  output: 10.00, ctx: 1048576, enc: 'gemini' },
      'gemini-2.5-flash':      { name: 'Gemini 2.5 Flash',      input: 0.15,  output: 0.60,  ctx: 1048576, enc: 'gemini' },
      'gemini-2.5-flash-lite': { name: 'Gemini 2.5 Flash-Lite', input: 0.075, output: 0.30,  ctx: 1048576, enc: 'gemini' },
      'gemini-2.0-flash':      { name: 'Gemini 2.0 Flash',      input: 0.10,  output: 0.40,  ctx: 1048576, enc: 'gemini' }
    }
  },
  deepseek: {
    name: 'DeepSeek',
    icon: '🟣',
    color: '#7c3aed',
    models: {
      'deepseek-v3': { name: 'DeepSeek V3', input: 0.27,  output: 1.10, ctx: 65536, enc: 'deepseek' },
      'deepseek-r1': { name: 'DeepSeek R1', input: 0.55,  output: 2.19, ctx: 65536, enc: 'deepseek' }
    }
  },
  xai: {
    name: 'xAI',
    icon: '⚡',
    color: '#ef4444',
    models: {
      'grok-3':      { name: 'Grok 3',      input: 3.00,  output: 15.00, ctx: 131072, enc: 'grok' },
      'grok-3-mini': { name: 'Grok 3 Mini', input: 0.30,  output: 0.50,  ctx: 131072, enc: 'grok' }
    }
  }
};

// Flat model list helper
function getAllModels() {
  const all = [];
  for (const [pid, p] of Object.entries(PROVIDERS)) {
    for (const [mid, m] of Object.entries(p.models)) {
      all.push({ pid, mid, provName: p.name, icon: p.icon, color: p.color, ...m });
    }
  }
  return all;
}
