import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Briefcase, Mail, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Login() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({ 
        email,
        options: {
          shouldCreateUser: !isLogin,
        }
      });
      if (error) throw error;
      setStep('otp');
    } catch (err: any) {
      if (isLogin && err.status === 400) {
         setError('가입되지 않은 이메일이거나 오류가 발생했습니다.');
      } else {
         setError(err.message || '인증 코드 전송 중 오류가 발생했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.verifyOtp({ 
        email, 
        token: otp,
        type: 'email'
      });
      if (error) throw error;
      navigate('/');
    } catch (err: any) {
      setError(err.message || '인증 코드가 올바르지 않습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#191919] flex items-center justify-center p-4 selection:bg-[rgba(46,170,220,0.2)]">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[400px] bg-white dark:bg-[#202020] rounded-xl shadow-[0_5px_15px_rgba(0,0,0,0.08)] dark:shadow-[0_5px_15px_rgba(0,0,0,0.2)] overflow-hidden"
      >
        <div className="p-8 pb-6 border-b border-[#E1E1E1] dark:border-[#373737]">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 bg-[#F1F1EF] dark:bg-[#2F2F2F] rounded-xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-[#37352F] dark:text-[#EBEBEB]" />
            </div>
          </div>
          <h1 className="text-[22px] font-bold text-center text-[#37352F] dark:text-[#EBEBEB] tracking-tight mb-2">
            AI JOB MENTOR
          </h1>
          <p className="text-[14px] text-center text-[#787774] dark:text-[#9B9B9B]">
            {step === 'otp' ? '이메일로 전송된 인증 코드를 입력하세요' : (isLogin ? '등록된 이메일로 로그인하세요' : '새로운 계정을 생성하세요')}
          </p>
        </div>

        <div className="p-8 pt-6">
          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-[13px] text-[#EB5757] bg-[#EB5757]/10 dark:bg-[#EB5757]/20 border border-[#EB5757]/20 rounded-lg">
                  {error}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[#37352F] dark:text-[#EBEBEB]">
                  이메일
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-[#9B9A97]" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2 border border-[#E1E1E1] dark:border-[#373737] rounded-lg text-[14px] bg-transparent text-[#37352F] dark:text-[#EBEBEB] focus:outline-none focus:ring-2 focus:ring-[rgba(46,170,220,0.5)] focus:border-transparent transition-shadow disabled:opacity-50 placeholder-[#9B9A97]"
                    placeholder="name@example.com"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-[#2EAADC] hover:bg-[#2094C5] text-white text-[14px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  '인증 코드 전송'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-[13px] text-[#EB5757] bg-[#EB5757]/10 dark:bg-[#EB5757]/20 border border-[#EB5757]/20 rounded-lg">
                  {error}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="block text-[13px] font-semibold text-[#37352F] dark:text-[#EBEBEB]">
                  인증 코드 (6자리)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ShieldCheck className="h-4 w-4 text-[#9B9A97]" />
                  </div>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="block w-full pl-9 pr-3 py-2 border border-[#E1E1E1] dark:border-[#373737] rounded-lg text-[14px] bg-transparent text-[#37352F] dark:text-[#EBEBEB] focus:outline-none focus:ring-2 focus:ring-[rgba(46,170,220,0.5)] focus:border-transparent transition-shadow disabled:opacity-50 placeholder-[#9B9A97] tracking-widest text-center font-mono"
                    placeholder="000000"
                    required
                    disabled={loading}
                    maxLength={6}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-[#2EAADC] hover:bg-[#2094C5] text-white text-[14px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  '인증 확인'
                )}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setError(null);
                }}
                disabled={loading}
                className="w-full py-2 px-4 text-[13px] font-medium text-[#787774] dark:text-[#9B9B9B] hover:text-[#37352F] dark:hover:text-[#EBEBEB] transition-colors disabled:opacity-50 mt-2"
              >
                이메일 다시 입력하기
              </button>
            </form>
          )}
        </div>

        {step === 'email' && (
          <div className="p-4 bg-[#F9F9F8] dark:bg-[#1A1A1A] border-t border-[#E1E1E1] dark:border-[#373737] text-center">
            <p className="text-[13px] text-[#787774] dark:text-[#9B9B9B]">
              {isLogin ? '계정이 없으신가요?' : '이미 계정이 있으신가요?'}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                }}
                className="ml-1.5 font-medium text-[#2EAADC] hover:text-[#2094C5] focus:outline-none transition-colors"
              >
                {isLogin ? '회원가입' : '로그인'}
              </button>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
