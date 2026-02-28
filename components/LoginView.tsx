
import React, { useState } from 'react';
import { User } from '../types';

interface LoginViewProps {
  onLogin: (user: User) => void;
  onBack: () => void;
}

const AVATARS = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Buddy',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Cookie'
];

const LoginView: React.FC<LoginViewProps> = ({ onLogin, onBack }) => {
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim().length < 2) {
      alert('닉네임을 2자 이상 입력해주세요.');
      return;
    }

    onLogin({
      nickname: nickname.trim(),
      avatarUrl: avatar,
      joinDate: Date.now()
    });
  };

  return (
    <div className="max-w-md mx-auto animate-fadeIn py-8">
      <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl rotate-3">
            <i className="fas fa-user-circle text-4xl"></i>
          </div>
          <h2 className="text-2xl font-black text-slate-800">서비스 시작하기</h2>
          <p className="text-slate-500 text-sm mt-1">닉네임을 설정하고 학습 기록을 관리하세요.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">닉네임</label>
            <input 
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="멋진 간호학도"
              className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-indigo-500 focus:outline-none transition-all text-slate-800 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">프로필 캐릭터 선택</label>
            <div className="grid grid-cols-4 gap-3">
              {AVATARS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAvatar(url)}
                  className={`relative aspect-square rounded-2xl overflow-hidden border-4 transition-all ${
                    avatar === url ? 'border-indigo-500 scale-105 shadow-md' : 'border-slate-50 opacity-60 grayscale hover:opacity-100 hover:grayscale-0'
                  }`}
                >
                  <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                  {avatar === url && (
                    <div className="absolute inset-0 flex items-center justify-center bg-indigo-500/10">
                      <i className="fas fa-check text-indigo-600 bg-white rounded-full p-1 text-[10px]"></i>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <button
              type="submit"
              className="w-full py-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-lg active:scale-95"
            >
              학습 시작하기
            </button>
            <button
              type="button"
              onClick={onBack}
              className="w-full py-3 rounded-xl font-bold text-slate-400 hover:text-slate-600 transition-all text-sm"
            >
              나중에 하기
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 p-6 bg-slate-100/50 rounded-2xl border border-slate-200">
        <p className="text-xs text-slate-500 leading-relaxed text-center">
          <i className="fas fa-shield-alt mr-1"></i>
          입력하신 정보는 브라우저의 로컬 스토리지에만 저장되며, <br/>
          어떠한 서버로도 전송되지 않습니다.
        </p>
      </div>
    </div>
  );
};

export default LoginView;
