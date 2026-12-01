/** Kaomoji by mood. Pure data + picker, safe anywhere. */
export const kaomojiSets = {
  happy: ['(◕‿◕✿)', '(＾▽＾)', '(๑˃ᴗ˂)ﻭ', '٩(◕‿◕｡)۶', '(*^ω^*)', '(｡◕‿◕｡)', 'ヽ(・∀・)ﾉ', '(⌒▽⌒)☆'],
  love: ['(♡˙︶˙♡)', '(´∀｀)♡', '(っ˘з(˘⌣˘ )', '(◍•ᴗ•◍)❤', '♡(ӦｖӦ｡)', '(ɔˆ ³(ˆ⌣ˆc)', '(｡♡‿♡｡)', '( ˘ ³˘)♥'],
  wink: ['(｡•̀ᴗ-)✧', '(^_-)☆', '(・ω<)', '(๑˃̵ᴗ˂̵)و', '(>ω^)', '(^_~)', '( ˘͈ ᵕ ˘͈♡)', '(￣▽￣)ノ'],
  sleepy: ['(－_－) zzZ', '(∪｡∪)｡｡｡zzz', '(=_=)', '(ᴗ˳ᴗ)', '(－ω－) zzZ', '(｡-ω-)zzz', '( ˘ω˘ )ｽﾔｧ…', '(¦3[▓▓]'],
  surprised: ['(⊙_⊙)', '(°ロ°) !', 'Σ(°△°|||)', '(O_O;)', '(・□・;)', '(ﾟДﾟ;)', '(*ﾟﾛﾟ)', 'w(°ｏ°)w'],
  cry: ['(╥﹏╥)', '(っ˘̩╭╮˘̩)っ', '(｡•́︿•̀｡)', '(ಥ﹏ಥ)', '(T_T)', '(；へ：)', '｡ﾟ(ﾟ´Д｀ﾟ)ﾟ｡', '(´；ω；`)'],
  smug: ['(￣ω￣)', '( ̄ー ̄)', '(¬‿¬)', '(￣▽￣)', '( ͡° ᴗ ͡°)', '(ㆆ_ㆆ)', '(・`ω´・)', '(￢‿￢ )'],
  angry: ['(╬ Ò﹏Ó)', '(｀Д´)', '(ꐦ°᷄д°᷅)', '(＃`Д´)', '(・`ω´・)', 'ヽ(`⌒´メ)ノ', '(눈_눈)', '(¬_¬")'],
  shy: ['(⁄ ⁄•⁄ω⁄•⁄ ⁄)', '(〃▽〃)', '(*/ω＼*)', '(//▽//)', '(〃ω〃)', '(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)', '(｡>﹏<｡)', '(*ﾉωﾉ)'],
  cat: ['(=^･ω･^=)', '(=①ω①=)', 'ฅ^•ﻌ•^ฅ', '(=ↀωↀ=)', '(^・ω・^ )', '(=^‥^=)', 'ฅ(^◕ᴥ◕^)ฅ', '(ΦωΦ)'],
  excited: ['☆*:.｡.o(≧▽≦)o.｡.:*☆', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', '(☆▽☆)', '＼(≧▽≦)／', '(๑•̀ㅂ•́)و✧', 'o(≧▽≦)o', '(ﾉ´ヮ`)ﾉ*: ･ﾟ', '٩(ˊᗜˋ*)و'],
} as const;

export type KaomojiMood = keyof typeof kaomojiSets;
export const kaomojiMoods = Object.keys(kaomojiSets) as KaomojiMood[];

/**
 * Returns a kaomoji for `mood` (unknown moods fall back to `happy`).
 * Pass `seed` (any integer) for a deterministic pick; otherwise it is random.
 */
export function kaomoji(mood: KaomojiMood | string = 'happy', seed?: number): string {
  const list: readonly string[] = (kaomojiSets as Record<string, readonly string[]>)[mood] ?? kaomojiSets.happy;
  const i = seed === undefined ? Math.floor(Math.random() * list.length) : Math.abs(Math.floor(seed)) % list.length;
  return list[i]!;
}
