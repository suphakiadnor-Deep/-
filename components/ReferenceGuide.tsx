import React from 'react';

const ReferenceGuide: React.FC = () => {
  return (
    <div className="bg-nexus-800 rounded-xl p-6 border border-nexus-700 shadow-lg mt-8">
      <h3 className="text-xl font-bold text-nexus-accent mb-4 border-b border-nexus-700 pb-2">
        เกณฑ์การประเมินคำพูด (Keyword Evaluation Table)
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Aggressive Table */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <h4 className="font-semibold text-red-400">กลุ่มความเสี่ยงสูง: ความก้าวร้าว/ความกดดัน (Aggression)</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-300">
              <thead className="text-xs text-gray-400 uppercase bg-nexus-900/50">
                <tr>
                  <th className="px-3 py-2 rounded-tl-lg">คำ/วลี (Keyword)</th>
                  <th className="px-3 py-2 rounded-tr-lg">คำแนะนำ (Suggestion)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-700">
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"ต้องทำเดี๋ยวนี้"</td>
                  <td className="px-3 py-2">เปลี่ยนเป็นกำหนดกรอบเวลาที่ชัดเจนแต่สุภาพ</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"ไร้สาระ / ไม่เข้าท่า"</td>
                  <td className="px-3 py-2">หลีกเลี่ยงการโจมตีความคิดเห็นโดยตรง</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"ผมไม่สนหรอกว่า..."</td>
                  <td className="px-3 py-2">แสดงความรับฟังปัญหา ก่อนเสนอทางออก</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"คุณผิด / คุณเข้าใจผิด"</td>
                  <td className="px-3 py-2">ใช้ "มุมมองของผมคือ..." เพื่อลดการปะทะ</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"อย่ามาแก้ตัว"</td>
                  <td className="px-3 py-2">ถามถึงสาเหตุของปัญหาแทนการกล่าวโทษ</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-red-300/80 mt-1">
            *ผลกระทบ: คู่เจรจาจะเข้าสู่โหมดป้องกันตัว (Defensive) และปิดกั้นการสื่อสาร
          </p>
        </div>

        {/* Hesitant Table */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <h4 className="font-semibold text-yellow-400">กลุ่มความเสี่ยงสูง: ความอ่อนข้อ/ความลังเล (Submissive)</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-300">
              <thead className="text-xs text-gray-400 uppercase bg-nexus-900/50">
                <tr>
                  <th className="px-3 py-2 rounded-tl-lg">คำ/วลี (Keyword)</th>
                  <th className="px-3 py-2 rounded-tr-lg">คำแนะนำ (Suggestion)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-700">
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"อาจจะ / ไม่แน่ใจ"</td>
                  <td className="px-3 py-2">ตรวจสอบข้อมูลให้ชัวร์ แล้วตอบด้วยความมั่นใจ</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"ขอโทษที่รบกวน"</td>
                  <td className="px-3 py-2">เปลี่ยนเป็น "ขอบคุณที่สละเวลา" (เชิงบวก)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"แล้วแต่คุณเลย"</td>
                  <td className="px-3 py-2">เสนอทางเลือกที่คุณยอมรับได้ (Assertive)</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"ถ้าคุณโอเค..."</td>
                  <td className="px-3 py-2">ระบุความต้องการของคุณให้ชัดเจน</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-white">"หวังว่าคงได้..."</td>
                  <td className="px-3 py-2">ใช้คำที่แสดงความมุ่งมั่น เช่น "ผมตั้งใจว่า..."</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-yellow-300/80 mt-1">
            *ผลกระทบ: ลดความน่าเชื่อถือ และอาจถูกฝ่ายตรงข้ามเอาเปรียบ
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReferenceGuide;