
import React, { useState, useCallback } from 'react';
import { ATTACK_KINDS } from './constants';
import { identifyAttackKind, getForensicSteps } from './services/geminiService';
import { ForensicStep } from './types';
import LoadingSpinner from './components/LoadingSpinner';

const App: React.FC = () => {
  const [userSituation, setUserSituation] = useState<string>('');
  const [identifiedAttackDisplayName, setIdentifiedAttackDisplayName] = useState<string | null>(null);
  const [forensicSteps, setForensicSteps] = useState<ForensicStep[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>("Đang tạo hướng dẫn...");

  const handleAnalyzeSituation = useCallback(async () => {
    setLoading(true);
    setError(null);
    setForensicSteps(null);
    setIdentifiedAttackDisplayName(null);
    setLoadingMessage("Đang xác định kiểu tấn công...");

    if (!userSituation.trim()) {
      setError("Vui lòng mô tả tình huống để phân tích.");
      setLoading(false);
      return;
    }

    try {
      const identifiedAttack = await identifyAttackKind(userSituation);

      if (!identifiedAttack) {
        setError("Không thể xác định kiểu tấn công từ mô tả của bạn hoặc kiểu tấn công không được hỗ trợ. Vui lòng thử mô tả chi tiết hơn.");
        setLoading(false);
        return;
      }

      setIdentifiedAttackDisplayName(identifiedAttack);
      setLoadingMessage(`Đang tạo hướng dẫn cho: ${identifiedAttack}...`);

      const steps = await getForensicSteps(identifiedAttack);
      setForensicSteps(steps);

    } catch (err: any) {
      console.error('Failed to process situation:', err);
      setError(`Không thể lấy hướng dẫn: ${err.message || 'Lỗi không xác định.'}`);
    } finally {
      setLoading(false);
    }
  }, [userSituation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-4xl text-center py-8 bg-white shadow-lg rounded-xl mb-8">
        <h1 className="text-4xl font-extrabold text-indigo-800 mb-2">
          🛡️ Forensic Advisor
        </h1>
        <p className="text-xl text-gray-600">
          Hướng dẫn phân tích sự cố an ninh mạng
        </p>
      </header>

      <section className="w-full max-w-4xl bg-white shadow-lg rounded-xl p-6 sm:p-8 mb-8">
        <h2 className="text-2xl font-bold text-indigo-700 mb-6">
          Mô tả tình huống bạn đang gặp phải:
        </h2>
        <textarea
          className="w-full p-4 border border-gray-500 bg-gray-700 text-white placeholder-gray-400 rounded-lg text-lg focus:ring-blue-600 focus:border-blue-600 transition-colors duration-200 resize-y min-h-[120px] shadow-sm"
          placeholder="Ví dụ: Máy chủ của tôi bị quá tải bởi các yêu cầu từ nhiều địa chỉ IP khác nhau, dẫn đến dịch vụ không khả dụng..."
          value={userSituation}
          onChange={(e) => setUserSituation(e.target.value)}
          aria-label="Mô tả tình huống an ninh mạng"
        />
        <button
          onClick={handleAnalyzeSituation}
          className={`
            mt-6 w-full py-3 px-6 rounded-lg text-lg font-semibold transition-all duration-300
            ${loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
            }
          `}
          disabled={loading}
        >
          {loading ? 'Đang phân tích...' : 'Phân tích tình huống'}
        </button>
      </section>

      {loading && <LoadingSpinner message={loadingMessage} />}

      {error && (
        <div className="w-full max-w-4xl bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl relative mb-8" role="alert">
          <strong className="font-bold">Lỗi!</strong>
          <span className="block sm:inline ml-2">{error}</span>
        </div>
      )}

      {forensicSteps && identifiedAttackDisplayName && (
        <section className="w-full max-w-4xl bg-white shadow-lg rounded-xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-indigo-700 mb-6">
            Hướng dẫn phân tích cho: <span className="text-blue-600">{identifiedAttackDisplayName}</span>
          </h2>
          <div className="space-y-6">
            {forensicSteps.map((step, index) => (
              <div key={index} className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Bước {index + 1}: {step.title}
                </h3>
                <div className="text-gray-700 leading-relaxed prose prose-indigo max-w-none">
                  <pre className="whitespace-pre-wrap font-mono text-sm bg-gray-100 p-3 rounded-md overflow-x-auto border border-gray-300">
                    {step.detail}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-12 text-gray-500 text-sm">
        <p>&copy; 2024 Forensic Advisor. Powered by Gemini API.</p>
      </footer>
    </div>
  );
};

export default App;
