'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import jsPDF from 'jspdf';
import DoctorBookingModal from '@/app/(routes)/dashboard/_components/DoctorBookingModal';

interface ResultData {
  problem: string;
  remedies: string[];
  advice: string;
  medicines?: string[];
  specialization: string;
}

export default function ResultPage() {
  const { id } = useParams();
  const sessionId = id as string;

  const [summary, setSummary] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/result-summary?sessionId=${sessionId}`);
        if (!res.ok) throw new Error('Failed to get result');
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error('Result error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [sessionId]);

  const downloadPrescription = () => {
    if (!summary) return;
    const doc = new jsPDF();
    doc.setFillColor(0, 102, 204);
    doc.rect(0, 0, 210, 30, 'F');
    doc.addImage('/med-logo.png', 'PNG', 10, 4, 30, 22);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text('MedBot AI Clinic', 45, 12);
    doc.setFontSize(10);
    doc.text('Virtual Medical Consultation', 45, 18);
    doc.text('123 Health St, Wellness City | +91-9876543210 | medbot@clinic.com', 45, 24);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(60);
    doc.setTextColor(180, 180, 180);
    doc.text('MedBot AI', pageWidth / 2, pageHeight / 2, {
      angle: 45,
      align: 'center'
    });
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.rect(20, 40, 170, 35);
    doc.text(`Name: ${patientName || '[Name]'}`, 25, 50);
    doc.text(`Age: ${patientAge || '[Age]'}`, 120, 50);
    doc.text(`Gender: ${patientGender || '[Gender]'}`, 25, 60);
    doc.text(`Session ID: ${sessionId}`, 120, 60);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 25, 70);
    let y = 85;
    
    const checkPageBreak = (currentY: number, requiredSpace: number = 15) => {
      if (currentY + requiredSpace > doc.internal.pageSize.getHeight() - 15) {
        doc.addPage();
        return 20;
      }
      return currentY;
    };

    doc.setFontSize(14);
    doc.setTextColor(200, 0, 0);
    doc.text('Patient Problem:', 20, y);
    y += 8;
    doc.setFontSize(12);
    doc.setTextColor(0);
    
    const problemText = summary.problem ? String(summary.problem) : "Not provided";
    const problemLines = doc.splitTextToSize(problemText, 170);
    doc.text(problemLines, 25, y);
    y += problemLines.length * 7 + 10;
    
    y = checkPageBreak(y);

    if (summary.medicines && summary.medicines.length > 0) {
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0);
      doc.text('℞', 20, y + 5);
      doc.setFontSize(14);
      doc.setTextColor(128, 0, 128);
      doc.text('Prescribed Medicines:', 30, y);
      y += 8;
      doc.setFontSize(12);
      doc.setTextColor(0);
      summary.medicines.forEach((m) => {
        y = checkPageBreak(y, 8);
        doc.text(`• ${m}  [Dosage: ______ ]`, 25, y);
        y += 8;
      });
      y += 10;
    }
    
    y = checkPageBreak(y);
    
    // ✅ FIX: Added a check to ensure remedies exist before trying to loop through them
    if (summary.remedies && summary.remedies.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(0, 153, 51);
      doc.text('Suggested Remedies:', 20, y);
      y += 8;
      doc.setFontSize(12);
      doc.setTextColor(0);
      summary.remedies.forEach((r) => {
        y = checkPageBreak(y, 8);
        doc.text(`• ${r}`, 25, y);
        y += 8;
      });
      y += 10;
    }

    y = checkPageBreak(y, 20);

    doc.setFontSize(14);
    doc.setTextColor(0, 102, 204);
    doc.text("AI Doctor's Final Advice:", 20, y);
    y += 8;
    doc.setFontSize(12);
    doc.setTextColor(0);
    
    const adviceText = summary.advice ? String(summary.advice) : "Not provided";
    const adviceLines = doc.splitTextToSize(adviceText, 170);
    
    if (y + adviceLines.length * 7 > doc.internal.pageSize.getHeight() - 15) {
      doc.addPage();
      y = 20;
    }
    
    doc.text(adviceLines, 25, y);
    y += adviceLines.length * 7 + 20;
    
    y = checkPageBreak(y, 30);
    doc.setFontSize(12);
    doc.text('_________________________', 120, y);
    doc.text('AI Doctor: MedBot MD', 130, y + 10);
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(
      'Disclaimer: This prescription is AI-generated. Consult a certified doctor for serious conditions.',
      20,
      doc.internal.pageSize.getHeight() - 7
    );
    doc.save(`Prescription-${sessionId}.pdf`);
  };

  if (loading) return <div className="p-6 text-center">⏳ Generating summary...</div>;
  if (!summary) return <div className="p-6 text-center text-red-500">❌ Could not generate result.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-4 rounded shadow mb-4 max-w-2xl mx-auto">
        <h2 className="text-lg font-semibold mb-2">🧍 Patient Information</h2>
        <div className="flex flex-col gap-2">
          <input
            type="text"
            placeholder="Name"
            className="border p-2 rounded"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
          />
          <input
            type="number"
            placeholder="Age"
            className="border p-2 rounded"
            value={patientAge}
            onChange={(e) => setPatientAge(e.target.value)}
          />
          <select
            className="border p-2 rounded"
            value={patientGender}
            onChange={(e) => setPatientGender(e.target.value)}
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <button
          onClick={downloadPrescription}
          className="mt-3 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          📄 Download Prescription (PDF)
        </button>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-5 rounded shadow">
          <h2 className="text-xl font-bold">🩺 Consultation Summary</h2>
          
          <div className="mt-4 space-y-4">
            <div>
              <h3 className="font-semibold text-red-600">Patient Problem:</h3>
              <p className="text-gray-700 mt-1">{summary.problem || 'No problem detected'}</p>
            </div>

            {summary.medicines && summary.medicines.length > 0 && (
              <div>
                <h3 className="font-semibold text-purple-600">💊 Prescribed Medicines:</h3>
                <ul className="list-disc list-inside text-gray-700 mt-1">
                  {summary.medicines.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>
            )}

            {summary.remedies && summary.remedies.length > 0 && (
              <div>
                <h3 className="font-semibold text-green-600">🌿 Suggested Remedies:</h3>
                <ul className="list-disc list-inside text-gray-700 mt-1">
                  {summary.remedies.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}

            <div>
              <h3 className="font-semibold text-blue-600">🩻 AI Doctor&apos;s Final Advice:</h3>
              <p className="text-gray-700 mt-1">{summary.advice || 'No advice available'}</p>
            </div>
          </div>
        </div>
      </div>
      
      {summary && summary.specialization && (
        <div className="mt-8 flex justify-center">
          <DoctorBookingModal
            sessionId={sessionId}
            specialization={summary.specialization}
          />
        </div>
      )}
    </div>
  );
}