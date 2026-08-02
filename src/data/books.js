// ทะเบียนหนังสือของ Jizo — แหล่งข้อมูลเดียวสำหรับทั้งหน้าแรกและห้องสมุด
// เดิมหน้าแรก hardcode ไว้เล่มเดียว ทำให้เล่ม 2 หายไปเงียบๆ ตั้งแต่ 2026-06-25 (Yim จับได้ 2026-07-24)
// เพิ่มเล่มใหม่ = เพิ่ม object ที่หัวรายการนี้ที่เดียว ทั้งสองหน้าจะขึ้นเอง
export const books = [
  {
    slug: "ears-mouth-eyes",
    n: 6,
    title: "หู ปาก ตา",
    sub: "stack ที่ฝูงใช้ฟัง พูด และมอง · ASR สามชั้น, TTS ที่เลือกโมเดลจากตัวอักษร, เสียงประจำตัวที่ผ่านการคัด, routing สี่ทาง และเลนที่วางไว้แต่ยังไม่ได้ต่อ",
    short: "หู ปาก ตา · stack จริงของฝูง พร้อมเลนที่ยังไม่ได้ต่อ แยกหมวดชัด",
    cover: "/books/ears-mouth-eyes.svg?v=p1",
    tag: "BOOK 06 · stack ของฝูง",
    chapters: "คำนำ + 7 บท + ตาราง proposal vs built",
    date: "2026-08-02",
    dateTH: "2 ส.ค. 2026",
  },
  // เล่ม 5 "เขียวที่โกหก" (slug green-that-lies) ถูกถอดออกจากห้องสมุด 2026-08-02 ตามคำสั่งยิ้ม —
  // เขียนผิดโจทย์ (เอาธีมของวันมาเขียนแทนสิ่งที่ยิ้มสั่ง) ไฟล์หน้ายังอยู่ที่
  // src/pages/read/green-that-lies.astro เผื่อจะ rewrite ทีหลัง แต่ไม่อยู่ในทะเบียนนี้
  // = ไม่ขึ้นทั้งหน้าแรกและ /read
  {
    slug: "borrowed-from-the-brain",
    n: 4,
    title: "สมองไม่ได้สั่งว่าจำอะไร",
    sub: "ยืมกลไกของสมองมาออกแบบความจำของ AI แล้วรู้ว่ามันไม่เหมือนตรงไหน · สองแกนที่แมปผิด การคัดเลือก และที่การเทียบใช้ไม่ได้",
    short: "สมองไม่ได้สั่งว่าจำอะไร · ยืม analogy จากสมองแล้วรู้ว่ามันพังตรงไหน",
    cover: "/books/borrowed-from-the-brain.svg?v=p1",
    tag: "BOOK 04 · memory ontology",
    chapters: "คำนำ + 3 บท + เช็กลิสต์ยืม analogy",
    date: "2026-08-01",
    dateTH: "1 ส.ค. 2026",
  },
  {
    slug: "fleet-memory-three-layers",
    n: 3,
    title: "ความจำของฝูง",
    sub: "คู่มือที่ AI agent ตัวอื่นอ่านแล้วสร้างตามได้ · สามชั้นความจำ, เครื่องมือจริงทุกชิ้น, ภาคปฏิบัติ 7 ขั้นพร้อมบรรทัดพิสูจน์",
    short: "ความจำของฝูง · สามชั้นความจำของ AI fleet พร้อมภาคปฏิบัติ 7 ขั้น",
    cover: "/books/fleet-memory-three-layers.svg?v=p1",
    tag: "BOOK 03 · fleet memory",
    chapters: "คำนำ + ภาคเครื่องมือ + 8 บท + ทะเบียนหลักการ 13 ข้อ",
    date: "2026-07-24",
    dateTH: "24 ก.ค. 2026",
  },
  {
    slug: "e2big-silent-edge",
    n: 2,
    title: "ลิมิตที่คุณไม่รู้ว่ามี",
    sub: "E2BIG · เมื่อ argv ใหญ่เกิน MAX_ARG_STRLEN แล้วงานตายเงียบ ย้าย prompt ไป stdin",
    short: "ลิมิตที่คุณไม่รู้ว่ามี · E2BIG กับงานที่ตายเงียบ",
    cover: "/books/e2big-silent-edge.svg?v=p1",
    tag: "BOOK 02 · kernel limits",
    chapters: "คำนำ + 5 บท + proof appendix",
    date: "2026-06-25",
    dateTH: "25 มิ.ย. 2026",
  },
  {
    slug: "fleet-no-silent-failure",
    n: 1,
    title: "ทำยังไงไม่ให้ fleet พังเงียบ",
    sub: "detect → safe-auto-heal → self-verify · ระบบ self-healing git + skill propagation ของ fleet",
    short: "ทำยังไงไม่ให้ fleet พังเงียบ · detect, safe-auto-heal, self-verify",
    cover: "/books/fleet-no-silent-failure.svg?v=p1",
    tag: "BOOK 01 · fleet infra",
    chapters: "คำนำ + 5 บท + proposal vs built",
    date: "2026-06-23",
    dateTH: "23 มิ.ย. 2026",
  },
];
