// Cut from apex.mjs 3.0.0 by the site build. Same code, same answers.
const XL = /上线前|发布前|不可逆|删库|生产(?:环境|事故)|安全(?:审计|漏洞)|数据迁移|迁移方案|合规|法律|before (?:release|launch|deploy)|배포 전|출시 전|되돌릴 수 없|운영 (?:장애|데이터)|보안 (?:감사|취약점|검토)|데이터 (?:이전|마이그레이션)|irreversible|production (?:incident|data)|security (?:audit|hole|review)|data migration/iu;
const L = /架构|设计(?:一个|一套|方案)|方案|根因|为什么(?:会|总|不)|为什么[^。！!\n]{0,24}(?:不了|不开|不出|不动|没有?|失败|报错|出错|崩|卡|慢|丢)|(?:有时候?|偶尔|经常|突然)[^。！!\n]{0,16}(?:不了|不开|不出|不动|失败|报错|出错|崩|卡|慢|丢)|死锁|竞态|重构|排查|性能|优化|审查|复核|取舍|对比|多文件|整个项目|算法|证明|아키텍처|설계|근본 원인|왜|교착|경쟁 상태|리팩터링|리팩토링|디버깅|성능|최적화|검토|비교|알고리즘|증명|architect|design|root cause|why (?:does|is|do)|deadlock|race condition|refactor|debug|performance|optimi[sz]e|review|trade-?off|compare|algorithm|prove/iu;
const M = /修|改|写|实现|生成|翻译|解释|总结|怎么|如何|为什么|分析|测试|配置|安装|核对|检查|整理|计算|推荐|고쳐|수정|바꿔|써 ?줘|작성|구현|만들어|번역|설명|요약|어떻게|분석|테스트|설정|설치|확인|정리|계산|추천|fix|change|write|implement|create|translate|explain|summar|how (?:do|to|can)|analy[sz]e|test|config|install|check|calculate|recommend/iu;
const SMALL = /^\s*(?:继续|好的?|嗯|可以|行|对|是的?|谢谢|你好|在吗|进度(?:如何|怎么样)?|完成了吗|계속(?:해)?|네|예|응|좋아요?|그래|고마워요?|감사합니다|안녕(?:하세요)?|ok(?:ay)?|yes|no|go on|continue|thanks?|hi|hello|status)[\s。.!！?？~～]*$/iu;
export function grade(text) {
  const s = String(text || '');
  if (SMALL.test(s)) return 'S';
  if (XL.test(s)) return 'XL';
  if (L.test(s) || s.length > 900) return 'L';
  if (M.test(s) || s.length > 160) return 'M';
  return 'S';
}

const KEY = /\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}|\bAIza[\w-]{30,}|\bgh[opsu]_\w{20,}|\bxox[abp]-[\w-]{10,}|\bAKIA[A-Z0-9]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY|\beyJ[\w-]{10,}\.[\w-]{10,}\.|(?:password|passwd|secret|token|api[_-]?key|密码|口令|密钥)\s*[:=：]\s*\S{6,}/i;
export function clean(raw) {
  const q = String(raw ?? '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (!q) return { error: 'empty' };
  if (KEY.test(q)) return { error: 'key' };
  if (q.length > 6000) return { error: 'long' };
  if (q.length > 12 && (q.match(/\?/g) || []).length > q.length * 0.3) return { error: 'encoding' };
  let masked = 0;
  const hide = (re, word) => { text = text.replace(re, () => { masked++; return word; }); };
  let text = q;
  hide(/(?:[A-Za-z]:[\\/]|\\\\[\w.-]+\\)[^\s"'<>|，。；）)]*/g, '<path>');
  hide(/(?<![\w/.:<])(?:~|\/(?:Users|home|root|mnt|etc|var|opt|tmp))\/[^\s"'，。；）)]*/g, '<path>');
  hide(/[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '<email>');
  hide(/(?<!\d)(?:\+?86[- ]?)?1[3-9]\d{9}(?!\d)/g, '<phone>');
  hide(/(?<!\d)\d{17}[\dXx](?!\d)/g, '<id>');
  hide(/(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g, '<ip>');
  return { text, masked };
}

