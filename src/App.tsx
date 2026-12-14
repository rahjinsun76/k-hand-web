// 한국공예치료사협회 K-Hand Web App (v1.1.0 - 카카오톡 상담 연동)
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  auth, 
  googleProvider, 
  getNotices, 
  getGallery, 
  getMainConfig,
  updateMainConfig,
  addNotice, 
  updateNotice,
  deleteNotice, 
  addGalleryItem, 
  deleteGalleryItem,
  updateGalleryItem,
  addApplication,
  getApplications,
  deleteApplication
} from './firebase';
import heroImg from './assets/images/hero.jpg';
import { signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import { 
  Menu, 
  X, 
  Phone, 
  Mail, 
  Instagram, 
  BookOpen, 
  ExternalLink, 
  ChevronRight,
  Heart,
  Baby,
  Smile,
  GraduationCap,
  ShoppingBag,
  ArrowRight,
  Plus,
  Trash2,
  Edit,
  LogOut,
  User as UserIcon,
  ClipboardList,
  Image as ImageIcon,
  MessageCircle,
  UserCheck,
  MapPin,
  Award,
  QrCode,
  Copy,
  Check,
  Sun,
  Moon
} from 'lucide-react';

// --- Constants ---
const DEFAULT_KAKAO_URL = "https://qr.kakao.com/talk/PUEqoPkMvMz5fsbC.JTfj.xZhVw-";
const DEFAULT_NOTICES = [
  { id: 'notice_default_1', date: "2026.05.10", title: "하반기 협회 정기 교육 신청 안내 (선착순)", badge: "중요" },
  { id: 'notice_default_2', date: "2026.05.01", title: "5월 가정의 달 기념 특강 일정 안내", badge: "교육" },
  { id: 'notice_default_3', date: "2026.04.15", title: "협회 홈페이지 리뉴얼 이벤트 결과 발표", badge: "이벤트" }
];

const DEFAULT_GALLERY = [
  { id: 'gallery_default_1', src: 'https://images.unsplash.com/photo-1513519245088-0e12902e15cb?auto=format&fit=crop&q=80&w=800', title: '한지 공예 램프', category: '자격증' },
  { id: 'gallery_default_2', src: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&q=80&w=800', title: '퀸링 플라워 아트', category: '성인' },
  { id: 'gallery_default_3', src: 'https://images.unsplash.com/photo-1506806732259-39c2d4a78ae7?auto=format&fit=crop&q=80&w=800', title: '아동 단체 수업', category: '아동' },
  { id: 'gallery_default_4', src: 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&q=80&w=800', title: '아기 한복 공예', category: '아동' },
  { id: 'gallery_default_5', src: 'https://images.unsplash.com/photo-1544411047-c491e34a2450?auto=format&fit=crop&q=80&w=800', title: '협회 워크숍', category: '전체' },
  { id: 'gallery_default_6', src: 'https://images.unsplash.com/photo-1513519245088-0e12902e15cb?auto=format&fit=crop&q=80&w=800', title: '작품 전시', category: '전체' },
  { id: 'gallery_default_7', src: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=800', title: '아동 창의 공예', category: '아동' },
  { id: 'gallery_default_8', src: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800', title: '어르신 치유 프로그램', category: '노인' },
  { id: 'gallery_default_9', src: 'https://images.unsplash.com/photo-1605722243979-fe0be8158232?auto=format&fit=crop&q=80&w=800', title: '자수 작업', category: '성인' },
  { id: 'gallery_default_10', src: 'https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&q=80&w=800', title: '페이퍼 아트 클래스', category: '성인' },
  { id: 'gallery_default_11', src: 'https://images.unsplash.com/photo-1540324153951-891179631b44?auto=format&fit=crop&q=80&w=800', title: '목공예 실습', category: '자격증' },
  { id: 'gallery_default_12', src: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&q=80&w=800', title: '협회 봉사 활동', category: '전체' }
];

// --- Components ---

const ConfirmDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "삭제 확인",
  description = "정말 삭제하시겠습니까? 삭제된 데이터는 즉시 목록에서 제외됩니다."
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[300] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[32px] p-8 w-full max-w-sm shadow-2xl text-center"
      >
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
          <Trash2 size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed break-keep">{description}</p>
        <div className="flex gap-3">
          <button 
            type="button"
            onClick={onClose} 
            className="flex-1 py-3.5 rounded-2xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            취소
          </button>
          <button 
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }} 
            className="flex-1 py-3.5 rounded-2xl font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/20 transition-colors cursor-pointer"
          >
            삭제하기
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const EditModal = ({ 
  isOpen, 
  onClose, 
  title, 
  initialValue, 
  onSave,
  onDelete,
  isNotice = false
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  initialValue: string | { title: string; badge: string; content: string }; 
  onSave: (value: any) => void;
  onDelete?: () => void;
  isNotice?: boolean;
}) => {
  const [value, setValue] = useState(typeof initialValue === 'string' ? initialValue : '');
  const [noticeData, setNoticeData] = useState({ title: '', badge: '공지', content: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      if (isNotice) {
        if (typeof initialValue === 'object') {
          setNoticeData(initialValue);
        } else {
          const [t, b, c] = initialValue.split('|').map(s => s.trim());
          setNoticeData({ 
            title: t || '', 
            badge: b || '공지', 
            content: c || '' 
          });
        }
      } else {
        setValue(typeof initialValue === 'string' ? initialValue : '');
      }
    }
  }, [isOpen, initialValue, isNotice]);

  const handleNoticeSave = () => {
    if (isNotice) {
      onSave(noticeData);
    } else {
      onSave(value);
    }
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Max dimensions: 800px
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Compress to 0.5 quality JPEG
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
          setValue(compressedBase64);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const isImageEdit = title.includes("사진") || title.includes("이미지");

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
        </div>
        
        <div className="space-y-6">
          {isNotice ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">공지 제목</label>
                <input 
                  type="text"
                  value={noticeData.title}
                  onChange={(e) => setNoticeData({ ...noticeData, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                  placeholder="제목을 입력하세요"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">배지 (예: 중요, 알림, 교육)</label>
                <input 
                  type="text"
                  value={noticeData.badge}
                  onChange={(e) => setNoticeData({ ...noticeData, badge: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                  placeholder="배지 내용"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">상세 내용</label>
                <textarea 
                  value={noticeData.content}
                  onChange={(e) => setNoticeData({ ...noticeData, content: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 min-h-[200px] text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                  placeholder="공지 상세 내용을 입력하세요..."
                />
              </div>
            </div>
          ) : (
            <>
              {isImageEdit && (
                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-500 ml-1">직접 업로드</label>
                  <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 text-center group hover:border-primary transition-all">
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef} 
                      accept="image/*"
                      onChange={handleFileUpload}
                    />
                    {value && value.startsWith('data:image') ? (
                      <div className="space-y-4">
                        <img src={value} className="h-32 mx-auto rounded-2xl shadow-xl object-cover aspect-video" alt="Preview" />
                        <p className="text-xs text-primary font-bold">새로운 사진이 준비되었습니다</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-sm group-hover:scale-110 transition-transform">
                          <ImageIcon size={32} className="text-slate-300" />
                        </div>
                        <p className="text-sm text-slate-500 font-medium font-sans">마우스로 클릭하여 사진을 선택하세요</p>
                      </div>
                    )}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-6 px-8 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all flex items-center gap-2 mx-auto"
                    >
                      <Plus size={16} /> 내 기기에서 사진 찾기
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 ml-1">
                  {isImageEdit ? "이미지 주소(URL) 또는 데이터 코드" : "내용 입력"}
                </label>
                <textarea 
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className={`w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 min-h-[140px] focus:ring-2 focus:ring-primary focus:outline-none transition-all ${isImageEdit ? 'text-xs font-mono' : 'text-sm font-medium leading-relaxed'}`}
                  placeholder={isImageEdit ? "http://... 형태의 주소나 업로드된 코드가 여기에 표시됩니다" : "내용을 입력하세요..."}
                />
              </div>
            </>
          )}
          
          {onDelete && (
            <button 
              type="button"
              onClick={onDelete}
              className="w-full py-3.5 mb-3 rounded-2xl font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Trash2 size={16} /> 이 활동 사진 삭제하기
            </button>
          )}

          <div className="flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all cursor-pointer"
            >
              취소
            </button>
            <button 
              type="button"
              onClick={handleNoticeSave}
              className="flex-1 py-4 rounded-2xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all cursor-pointer"
            >
              저장하기
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const Navbar = ({ user, onLogin, onLogout, isAdmin, onOpenAdminView, isDark, onToggleTheme }: { user: any, onLogin: () => void, onLogout: () => void, isAdmin: boolean, onOpenAdminView: () => void, isDark: boolean, onToggleTheme: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: '협회소개', href: '#mission' },
    { name: '공예치료', href: '#about' },
    { name: '프로그램안내', href: '#programs' },
    { name: '협회활동', href: '#association-gallery' },
    { name: '공지사항', href: '#notice' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md py-2' : 'bg-transparent py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0 flex items-center group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <span className="text-xl font-bold tracking-tighter text-primary">
              한국공예치료사 협회 K-Hand
            </span>
          </div>
          
          <div className="hidden lg:block relative">
            <div className="flex items-center space-x-1">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-slate-700 hover:text-primary px-3 py-2 text-[15px] font-semibold transition-colors"
                >
                  {link.name}
                </a>
              ))}
              <a 
                href="https://mkt.shopping.naver.com/link/6878ed78af62921b08b9bd2c"
                target="_blank"
                rel="noreferrer"
                className="ml-4 bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-primary-dark transition-all flex items-center gap-2 shadow-sm"
              >
                온라인 쇼핑몰 <ShoppingBag size={16} />
              </a>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
                title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
                className="ml-2 p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-primary hover:border-primary/30 transition-all cursor-pointer flex items-center justify-center"
              >
                {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
              </button>
              {user ? (
                <div className="flex items-center gap-2">
                  {isAdmin && (
                      <button 
                        onClick={onOpenAdminView}
                        className="flex items-center gap-1 text-primary hover:text-primary-dark p-2 transition-colors font-bold text-xs"
                        title="신청 현황 확인"
                      >
                      <ClipboardList size={18} />
                      <span className="hidden sm:inline">신청 목록</span>
                    </button>
                  )}
                  <button 
                    onClick={onLogout}
                    className="ml-2 flex items-center gap-1 text-slate-500 hover:text-red-500 p-2 transition-colors font-bold text-xs"
                    title="로그아웃"
                  >
                    <LogOut size={18} />
                    <span>로그아웃</span>
                  </button>
                </div>
              ) : (
                <button 
                  onClick={onLogin}
                  className="ml-2 flex items-center gap-1 text-slate-500 hover:text-primary p-2 transition-colors font-bold text-xs border border-slate-100 rounded-lg hover:border-primary/20"
                  title="관리자 로그인"
                >
                  <UserIcon size={18} />
                  <span>관리자</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-primary transition-all cursor-pointer"
            >
              {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-700 hover:text-primary p-2"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-slate-100 overflow-hidden shadow-xl"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-slate-700 hover:text-primary block px-3 py-3 text-sm font-semibold border-b border-slate-50"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <a 
                href="https://mkt.shopping.naver.com/link/6878ed78af62921b08b9bd2c"
                target="_blank" 
                rel="noreferrer"
                className="bg-primary text-white block px-3 py-4 rounded-xl text-center text-sm font-bold hover:bg-primary-dark mt-4"
              >
                온라인 쇼핑몰 바로가기
              </a>
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-4 px-3">
                {user ? (
                  <>
                    {isAdmin && (
                      <button 
                        onClick={() => { onOpenAdminView(); setIsOpen(false); }}
                        className="flex items-center gap-2 text-sm font-semibold text-primary"
                      >
                        <ClipboardList size={16} /> 신청 목록 확인
                      </button>
                    )}
                    <button 
                      onClick={() => { onLogout(); setIsOpen(false); }}
                      className="flex items-center gap-2 text-sm font-semibold text-red-500"
                    >
                      <LogOut size={16} /> 로그아웃
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => { onLogin(); setIsOpen(false); }}
                    className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                  >
                    <UserIcon size={16} /> 관리자 로그인
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ config, onEditImage, onEditText }: { config: any, onEditImage: (field: string) => void, onEditText?: (field: string, label: string) => void }) => {
  const textContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.16,
        delayChildren: 0.1,
      },
    },
  };

  const textItemVariants = {
    hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  const imageContainerVariants = {
    hidden: { opacity: 0, scale: 0.92, y: 32, filter: "blur(10px)" },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 1.1,
        delay: 0.35,
        ease: [0.16, 1, 0.3, 1] as const,
        when: "beforeChildren" as const,
        staggerChildren: 0.2,
      },
    },
  };

  const floatingCardVariants = {
    hidden: { opacity: 0, y: 24, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.75,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden bg-white">
       {/* Decorative Background Elements */}
       <div className="absolute top-20 right-[-10%] w-[60%] h-[80%] bg-secondary/20 rounded-full blur-[120px] -z-10" />
       
       <div className="section-container relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            variants={textContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={textItemVariants} className="flex items-center gap-2 mb-6">
              <div className="h-0.5 w-8 bg-primary" />
              <span className="text-xs font-bold tracking-widest text-primary uppercase relative group/badge flex items-center gap-1">
                {config?.heroBadge || "Korea-Hand Healing Art"}
                {onEditText && (
                  <button 
                    onClick={() => onEditText('heroBadge', '상단태그 수정')} 
                    className="opacity-0 group-hover/badge:opacity-100 p-1 text-slate-400 hover:text-primary transition-all rounded-full hover:bg-slate-50 cursor-pointer"
                    title="문구 수정"
                  >
                    <Edit size={12} />
                  </button>
                )}
              </span>
            </motion.div>
            
            <div className="relative group/title inline-block w-full">
              <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-8 leading-[1.1] text-slate-900 break-keep overflow-hidden">
                <motion.div
                  variants={textItemVariants}
                  className="whitespace-pre-line"
                >
                  {config?.heroTitle1 || "공예치료 전문기관"}
                </motion.div>
                <motion.div
                  variants={textItemVariants}
                  className="text-primary mt-1 whitespace-pre-line"
                >
                  {config?.heroTitle2 || "한국공예치료사협회 \n K-Hand"}
                </motion.div>
              </h1>
              {onEditText && (
                <div className="absolute -top-3 right-0 flex gap-2 z-10">
                  <button 
                    onClick={() => onEditText('heroTitle1', '제목 첫째줄 수정')} 
                    className="bg-white p-2 rounded-full border border-slate-100 shadow-md text-slate-400 hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer font-normal text-xs gap-1"
                    title="첫째 줄 수정"
                  >
                    <Edit size={14} /> <span className="text-[10px]">1줄</span>
                  </button>
                  <button 
                    onClick={() => onEditText('heroTitle2', '제목 둘째줄 수정')} 
                    className="bg-white p-2 rounded-full border border-slate-100 shadow-md text-slate-400 hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer font-normal text-xs gap-1"
                    title="둘째 줄 수정"
                  >
                    <Edit size={14} /> <span className="text-[10px]">2줄</span>
                  </button>
                </div>
              )}
            </div>

            <motion.div variants={textItemVariants} className="relative group/desc inline-block w-full mb-10">
              <p className="text-base md:text-lg text-slate-600 leading-relaxed break-keep whitespace-pre-line">
                {config?.heroDesc || `한국공예치료사협회 \n K-Hand는 성인·노인·아동 대상 공예치료 프로그램을 운영합니다. \n 감정회복, 스트레스 완화, 심리안정을 위한 다양한 공예치료 활동을 제공합니다.`}
              </p>
              {onEditText && (
                <button 
                  onClick={() => onEditText('heroDesc', '설명문 수정')} 
                  className="absolute -top-3 right-0 bg-white p-2 rounded-full border border-slate-100 shadow-md text-slate-400 hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer"
                  title="설명문 수정"
                >
                  <Edit size={16} />
                </button>
              )}
            </motion.div>

            <motion.div variants={textItemVariants} className="flex flex-wrap gap-4">
              <a href="#association-gallery" className="bg-primary text-white px-10 py-5 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:translate-y-[-2px] transition-all flex items-center gap-2 text-base cursor-pointer">
                협회 활동 보기 <ChevronRight size={22} />
              </a>
              <a href="#contact" className="bg-white text-primary border-2 border-primary/10 px-10 py-5 rounded-2xl font-bold hover:bg-secondary/30 transition-all text-base cursor-pointer">
                교육 상담
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            variants={imageContainerVariants}
            initial="hidden"
            animate="visible"
            className="relative"
          >
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className={`aspect-[4/5] md:aspect-square rounded-[40px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.1)] relative bg-slate-100 flex items-center justify-center border-4 border-dashed border-slate-200 ${onEditImage ? 'cursor-pointer' : ''}`}
              onClick={() => onEditImage && onEditImage('heroImage')}
            >
              {config?.heroImage ? (
                <motion.img 
                  src={config.heroImage || undefined} 
                  alt="한국공예치료사협회 공예치료 전문가 실습" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: [1, 1.1, 1] }}
                  transition={{
                    opacity: { duration: 1, delay: 0.4, ease: "easeOut" },
                    scale: { duration: 15, repeat: Infinity, ease: "easeInOut" }
                  }}
                />
              ) : (
                <motion.img 
                  src={heroImg} 
                  alt="한국공예치료사협회 공예치료 프로그램 전시" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  decoding="async"
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: [1, 1.1, 1] }}
                  transition={{
                    opacity: { duration: 1, delay: 0.4, ease: "easeOut" },
                    scale: { duration: 15, repeat: Infinity, ease: "easeInOut" }
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent pointer-events-none" />
              
              {onEditImage && (
                <div 
                  className="absolute bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-2xl z-30 flex items-center gap-2 font-bold text-sm"
                >
                  <ImageIcon size={20} />
                  <span>사진 변경</span>
                </div>
              )}
            </motion.div>
            
            {/* Achievement Badge Removed */}

            {/* Floating Label */}
            <motion.div
              variants={floatingCardVariants}
              className="absolute -bottom-10 -left-6 lg:-left-10 bg-[#004D40] p-6 lg:p-8 rounded-[32px] shadow-2xl text-white"
            >
               <div className="flex items-center gap-4 mb-3">
                  <Heart className="text-yellow-400" fill="currentColor" size={24} />
                  <span className="font-bold text-lg">Healing Focus</span>
               </div>
               <p className="text-white/70 text-sm leading-relaxed break-keep">말로 다 전하지 못한 감정을<br />손작업을 통해 천천히 마주합니다.</p>
            </motion.div>
          </motion.div>
       </div>
    </section>
  );
};

const About = ({ config, onEditImage, onEditText }: { config: any, onEditImage: (field: string) => void, onEditText?: (field: string, label: string) => void }) => {
  const points = [
    { t: "정서적 안정과 스트레스 해소", d: "다양한 조형 활동을 통해 감정을 순화하여 내적 스트레스와 긴장을 완화시킵니다." },
    { t: "성취감 유발과 자존감 향상", d: "자신만의 작품을 구상하고 완성하는 경험을 통해 건강한 자아를 형성하고 성취감을 제공합니다." },
    { t: "인지 기능 촉진과 감각 자극", d: "여러 가지 질감의 재료들을 손으로 다루며 미세한 운동 자극과 오감 활성화를 돕습니다." }
  ];

  return (
    <section id="about" className="bg-slate-50 py-24 md:py-32">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
           <motion.div
             initial={{ opacity: 0, y: 30 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
           >
              <h2 className="text-primary font-bold tracking-[0.2em] mb-4 uppercase text-sm">Main Concept</h2>
              
              <div className="relative group/title inline-block w-full">
                <h3 className="text-2xl md:text-3xl font-bold mb-8 text-slate-900 leading-tight break-keep whitespace-pre-line">
                  {config?.aboutTitle || "공예치료란 무엇인가요?"}
                </h3>
                {onEditText && (
                  <button 
                    onClick={() => onEditText('aboutTitle', '공예치료 소개 제목 수정')} 
                    className="absolute -top-3 right-0 bg-white p-2 rounded-full border border-slate-100 shadow-md text-slate-400 hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer"
                    title="제목 수정"
                  >
                    <Edit size={14} />
                  </button>
                )}
              </div>

              <div className="relative group/desc inline-block w-full">
                <p className="text-base text-slate-600 mb-10 leading-loose break-keep whitespace-pre-line">
                  {config?.aboutDesc || "공예치료란 손으로 만드는 과정 속에서 마음을 돌봅니다. 다양한 공예 활동을 통해 감정을 표현하고 정서적 안정을 돕는 심리치유를 목적으로 합니다. 반복되는 손작업은 마음을 차분하게 하고 완성의 경험을 통해 성취감을 얻게 합니다."}
                </p>
                {onEditText && (
                  <button 
                    onClick={() => onEditText('aboutDesc', '공예치료 소개 상세 수정')} 
                    className="absolute -top-3 right-0 bg-white p-2 rounded-full border border-slate-100 shadow-md text-slate-400 hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer"
                    title="설명 수정"
                  >
                    <Edit size={14} />
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {points.map((point, index) => (
                  <div key={index} className="flex gap-4 items-start">
                    <div className="w-1.5 h-1.5 bg-[#004D40] rounded-full mt-2 shrink-0" />
                    <div>
                      <h4 className="font-bold text-base mb-1 break-keep">{point.t}</h4>
                      <p className="text-slate-500 text-sm break-keep">{point.d}</p>
                    </div>
                  </div>
                ))}
              </div>
           </motion.div>

            <div className="relative group">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 40 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className={`aspect-video lg:aspect-square bg-slate-100 rounded-[48px] overflow-hidden shadow-2xl border-[16px] border-white relative ${onEditImage ? 'cursor-pointer' : ''}`}
                onClick={() => onEditImage && onEditImage('aboutImage')}
              >
                 <motion.img 
                   src={config?.aboutImage || "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&q=80&w=800"} 
                   className="w-full h-full object-cover" 
                   referrerPolicy="no-referrer" 
                   alt="공예치료 도구와 다양한 치유 재료"
                   loading="lazy"
                   decoding="async"
                   animate={{ scale: [1, 1.1, 1] }}
                   transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                 />
                 {onEditImage && (
                    <div className="absolute bottom-6 right-6 bg-[#004D40] text-white p-4 rounded-full shadow-2xl flex items-center gap-2 font-bold text-sm">
                      <ImageIcon size={20} />
                      <span>사진 변경</span>
                    </div>
                 )}
              </motion.div>
              {/* Accents */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-[#004D40]/10 rounded-full -z-10" />
           </div>
        </div>
      </div>
    </section>
  );
};

const Programs = ({ 
  config, 
  onEditProgramImage,
  onEditProgramTitle,
  onEditProgramBullets
}: { 
  config: any, 
  onEditProgramImage: (id: number) => void,
  onEditProgramTitle?: (id: number) => void,
  onEditProgramBullets?: (id: number) => void
}) => {
  const getProgramImage = (id: number, fallback: string) => {
    const img = config?.programImages?.[id];
    const resolved = (img && img.trim() && img !== 'undefined') ? img : fallback;
    if (id === 3 && (resolved.includes("photo-1502086223501-7ea6ecd79368") || resolved.includes("photo-1581579438747-1dc8c17bbce4") || resolved.includes("photo-1544816155-12df9643f363") || !resolved || resolved.trim() === '')) {
      return "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&q=80&w=600";
    }
    return resolved;
  };

  const defaultBullets1 = ["스트레스 완화와 정서 안정", "공예 활동을 통한 집중과 마음 환기", "편안한 소통과 심리적 휴식"];
  const defaultBullets2 = ["정서 안정과 심리적 지지", "자존감 및 자기표현 향상", "협동심과 사회성 발달"];
  const defaultBullets3 = ["인지 자극과 집중력 향상", "손작업을 통한 정서 안정", "사회적 교류와 활기찬 여가 활동"];

  const getProgramBullets = (id: number, fallback: string[]) => {
    const custom = config?.programBullets?.[id];
    if (!custom || !Array.isArray(custom) || custom.length === 0) return fallback;
    
    // Check if the current list matches old legacy default lists and replace with new ones
    const isLegacy = (
      (id === 1 && (custom.includes("스트레스 정서 완화") || custom.includes("집중과 마음환기") || custom.includes("마음의 평온 교류") || custom.includes("심리적 안정") || custom.includes("자기돌봄"))) ||
      (id === 2 && (custom.includes("정서 안정과 지지") && custom.includes("자아존중감 향상"))) ||
      (id === 3 && (custom.includes("인지 능력 고양") && custom.includes("마음 치유 활동")))
    );
    
    if (isLegacy) return fallback;
    return custom;
  };

  const programs = [
    {
      id: 1,
      title: config?.programTitles?.[1] || "성인대상",
      bullets: getProgramBullets(1, defaultBullets1),
      image: getProgramImage(1, "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=600")
    },
    {
      id: 3,
      title: config?.programTitles?.[3] || "시니어 대상",
      bullets: getProgramBullets(3, defaultBullets3),
      image: getProgramImage(3, "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&q=80&w=600")
    },
    {
      id: 2,
      title: config?.programTitles?.[2] || "아동·청소년 대상",
      bullets: getProgramBullets(2, defaultBullets2),
      image: getProgramImage(2, "https://images.unsplash.com/photo-1506806732259-39c2d4a78ae7?auto=format&fit=crop&q=80&w=600")
    }
  ];

  return (
    <section id="programs" className="py-24 bg-white">
      <div className="section-container">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[#004D40] font-bold mb-4 tracking-widest uppercase text-sm">Target Programs</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 break-keep">대상별 맞춤형 치유 가이드</h3>
          </div>
          <div className="space-y-8">
            {programs.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
                  <div className="flex gap-6 items-start">
                    <span className="text-7xl font-black text-[#004D40]/10 leading-none">{index + 1}</span>
                    <div className="pt-2">
                      <div className="flex items-center gap-2 group/title">
                        <h4 className="text-2xl font-extrabold text-[#004D40] mb-4 break-keep">{item.title}</h4>
                        {onEditProgramTitle && (
                          <button 
                            onClick={() => onEditProgramTitle(item.id)} 
                            className="opacity-0 group-hover/title:opacity-100 text-slate-400 hover:text-primary mb-4 p-1 hover:bg-slate-50 transition-all rounded cursor-pointer"
                            title="제목 수정"
                          >
                            <Edit size={14} />
                          </button>
                        )}
                      </div>
                      <div className="relative group/bullets">
                        <ul className="space-y-3">
                          {item.bullets.map((bullet, bi) => (
                            <li key={bi} className="flex items-center gap-3 text-slate-600 font-medium whitespace-no-wrap">
                              <div className="w-1.5 h-1.5 bg-[#004D40] rounded-full" />
                              {bullet}
                            </li>
                          ))}
                        </ul>
                        {onEditProgramBullets && (
                          <button 
                            onClick={() => onEditProgramBullets(item.id)} 
                            className="absolute -top-1 -right-8 opacity-0 group-hover/bullets:opacity-100 text-slate-400 hover:text-primary p-1 hover:bg-slate-50 transition-all rounded cursor-pointer"
                            title="특징 문구 수정"
                          >
                            <Edit size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="w-full md:w-80 h-48 rounded-2xl overflow-hidden shadow-md relative group">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    {onEditProgramImage && (
                      <button 
                        onClick={() => onEditProgramImage(item.id)}
                        className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-md opacity-0 group-hover:opacity-100 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Edit size={12} />
                        <span>사진 변경</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Curriculum = ({ onOpenApply }: { onOpenApply: () => void }) => {
  const grades = [
    {
      level: '3급',
      stepNum: '01',
      step: 'STEP 01 · 기초 과정',
      title: '공예심리사 3급',
      subtitle: '기초 이론 및 공예소재 이해',
      subjects: ['공예심리 기초이론', '공예소재별 특징'],
      highlights: [
        '공예 활동의 치유적 개념과 심리학적 기초 이해',
        '섬유·종이·자연물 등 다양한 공예소재별 감각 및 정서적 특징 파악',
        '기초 공예활동 프로그램 수행 및 안내 역량 습득'
      ]
    },
    {
      level: '2급',
      stepNum: '02',
      step: 'STEP 02 · 심화 과정',
      title: '공예심리사 2급',
      subtitle: '대상별 집단활동 진행 및 실습',
      subjects: ['대상별 공예심리', '공예 기반 프로그램 실습'],
      highlights: [
        '아동·청소년·성인·시니어 등 발달 및 대상별 심리 특성 이해',
        '집단활동 프로그램의 회기별 진행 기법 및 보조 실무',
        '대상 맞춤형 공예 기반 프로그램 매체 활용 실습'
      ]
    },
    {
      level: '1급',
      stepNum: '03',
      step: 'STEP 03 · 전문가 과정',
      title: '공예심리사 1급',
      subtitle: '프로그램 개발 및 강의·현장실습',
      subjects: ['공예심리 프로그램 개발', '강의 및 현장실습'],
      highlights: [
        '기관 및 대상의 치유 목표에 맞춘 공예심리 프로그램 기획·개발',
        '전문 강사로서의 교수 설계, 강의 시연 및 운영 노하우 전수',
        '학교·기업·복지시설 등 실제 교육 현장을 연계한 현장실습 수행'
      ]
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.24,
        delayChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 45, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.7,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -12 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.4, ease: 'easeOut' }
    }
  };

  return (
    <section id="curriculum" className="bg-white py-24 border-t border-slate-100 overflow-hidden">
      <div className="section-container">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-14"
          >
            <div className="inline-flex items-center gap-2 bg-[#004D40]/10 text-[#004D40] px-4 py-1.5 rounded-full text-xs font-extrabold mb-4 border border-[#004D40]/15">
              <Award size={15} className="text-primary shrink-0" />
              <span>민간자격 등록번호 제 2026-007480호</span>
            </div>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 break-keep">
              공예심리사 3급 · 2급 · 1급 교육과정 안내
            </h3>
            <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed break-keep text-base md:text-lg">
              공예심리사 과정은 <strong>3급(기초) → 2급(심화) → 1급(전문가)</strong> 순차 이수제로 운영되며, 이론부터 현장실습까지 단계별로 탄탄하게 전문성을 완성합니다.
            </p>
          </motion.div>

          {/* Animated Step Progress Line (Desktop) */}
          <div className="hidden lg:block relative max-w-4xl mx-auto mb-10 px-12">
            <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                className="h-full bg-gradient-to-r from-[#004D40] via-primary to-emerald-400 origin-left"
              />
            </div>
            <div className="flex justify-between -mt-4">
              {grades.map((item, idx) => (
                <motion.div
                  key={item.level}
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.2 + idx * 0.25, type: 'spring', stiffness: 220 }}
                  className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-primary/30 shadow-xs"
                >
                  <span className="w-6 h-6 rounded-full bg-[#004D40] text-white text-xs font-black flex items-center justify-center">
                    {item.stepNum}
                  </span>
                  <span className="text-xs font-extrabold text-[#004D40]">{item.level}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Coursework 3-Step Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid lg:grid-cols-3 gap-8 relative"
          >
            {grades.map((item, idx) => (
              <motion.div
                key={item.level}
                variants={cardVariants}
                whileHover={{ y: -8, transition: { duration: 0.25 } }}
                className="relative bg-slate-50/80 rounded-[32px] p-8 border border-slate-200/80 hover:border-primary/40 hover:shadow-xl transition-shadow flex flex-col justify-between group"
              >
                {/* Step Arrow Indicator between cards on Desktop */}
                {idx < grades.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.45 + idx * 0.25, duration: 0.4 }}
                    className="hidden lg:flex absolute -right-6 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-md items-center justify-center text-primary"
                  >
                    <ArrowRight size={16} />
                  </motion.div>
                )}

                <div>
                  {/* Top Badge Row */}
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span className="text-xs font-extrabold tracking-wider text-[#004D40] bg-[#004D40]/10 px-3.5 py-1.5 rounded-full">
                      {item.step}
                    </span>
                    <span className="text-xs font-black text-primary/40 group-hover:text-primary transition-colors">
                      STEP {item.stepNum}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="mb-6">
                    <h4 className="text-2xl font-black text-slate-900 mb-1">{item.title}</h4>
                    <p className="text-sm font-bold text-primary">{item.subtitle}</p>
                  </div>

                  {/* Subjects */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-100 mb-6 shadow-xs">
                    <div className="flex flex-wrap gap-2">
                      {item.subjects.map((subj) => (
                        <motion.span
                          key={subj}
                          variants={itemVariants}
                          className="text-xs font-bold bg-primary/10 text-[#004D40] px-3 py-1.5 rounded-xl border border-primary/20"
                        >
                          • {subj}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Key Learning Points */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      주요 학습 포인트
                    </p>
                    {item.highlights.map((pt, i) => (
                      <motion.div
                        key={i}
                        variants={itemVariants}
                        className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed break-keep"
                      >
                        <span className="text-primary font-bold mt-0.5">✓</span>
                        <span>{pt}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Unified Qualification Inquiry Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-12 p-8 rounded-[32px] bg-[#004D40] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl"
          >
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-widest block mb-1">
                3급 → 2급 → 1급 단계별 자격 취득 과정 · 민간자격 등록번호 제 2026-007480호
              </span>
              <h4 className="text-xl md:text-2xl font-extrabold mb-2 break-keep">
                기초 이론부터 전문가 현장실습까지 체계적인 성장
              </h4>
              <p className="text-sm text-white/80 break-keep">
                3급 통과 후 2급, 2급 통과 후 1급 과정으로 순차 진행됩니다. 개강 일정 및 수강 상담은 아래 버튼으로 문의해 주세요.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenApply}
              className="bg-white text-[#004D40] px-8 py-4 rounded-2xl font-extrabold text-sm hover:bg-white/90 transition-all shadow-lg shrink-0 cursor-pointer flex items-center gap-2"
            >
              <span>자격증 과정 문의·신청하기</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const HealingClasses = () => {
  const categories = [
    {
      title: "기업공예강의 & 기업 힐링 워크숍",
      subtitle: "스트레스 해소와 창의적 몰입",
      desc: "임직원들의 번아웃 예방과 감정 정화를 돕는 대표적인 기업공예강의 프로그램입니다. 다채로운 기업 힐링 워크숍을 통해 손끝 감각에 고도로 몰입하며 일상의 스트레스 해소와 따뜻한 성취감 및 마음의 여유를 선사합니다.",
      tags: ["#기업공예강의", "#기업힐링워크숍", "#스트레스해소", "#임직원워크숍"]
    },
    {
      title: "복지관 출강 & 요양시설 시니어 치유 교실",
      subtitle: "치매 예방과 심리적 활력 부여",
      desc: "노인복지관, 주간보호센터 등 다양한 복지관 출강 노하우를 바탕으로 어르신들의 인지 능력을 높이는 시니어 미술치료와 정서적 평온을 주는 원예치료를 복합 설계한 전문 공예수업 및 심리치료 프로그램입니다.",
      tags: ["#복지관출강", "#시니어치매예방", "#원예치료", "#실버공예"]
    },
    {
      title: "학교 단체수업 & 교육청 청소년 예술치료 교실",
      subtitle: "자아존중감 증진과 교사·학부모 연수",
      desc: "아동·청소년들의 자아존중감 증진과 정서 함양을 위한 전문적이고 체계적인 예술치료 및 미술치료 학교 단체수업입니다. 학기 중 진로체험 외에도 교육청 교사 연수, 학부모 연수 프로그램으로도 추천합니다.",
      tags: ["#학교단체수업", "#예술치료", "#교사연수", "#학부모연수"]
    },
    {
      title: "문화센터 & 소모임 힐링 원데이클래스",
      subtitle: "감성적인 나만의 아날로그 핸드메이드",
      desc: "일상 소모임부터 백화점 문화센터 교실까지 가볍게 경험할 수 있는 공예 원데이클래스 및 유익한 공예수업입니다. 정성 담긴 손작업 과정을 거치며 지친 일상에 편안한 휴식과 따뜻한 힐링을 맞이해보세요.",
      tags: ["#원데이클래스", "#공예수업", "#힐링원데이클래스", "#공예치료사"]
    }
    ,
    {
      title: "임산부 대상 태아 애착 형성 배냇저고리 만들기 힐링프로그램",
      subtitle: "예비 엄마들의 정서 안정과 태교",
      desc: "보건소 및 육아종합지원센터 출강 프로그램으로 인기 높은 임산부 대상 태아 애착 형성 배냇저고리 만들기 힐링프로그램입니다. 사랑 가득 담긴 한 땀 손작업에 고도로 몰입하며 산전 우울감을 완화하고 태아와 교감하는 따뜻한 안정을 얻습니다.",
      tags: ["#임산부태교", "#배냇저고리만들기", "#태아애착형성", "#보건소출강"]
    },
    {
      title: "병원 & 정신복지센터 전문",
      subtitle: "감정 치유와 깊은 내면의 위로",
      desc: "심리적 안정과 자존감 향상이 필요한 분들을 위해 치료 임상 경험을 보유한 전문 강사가 미술치료, 공예치료, 심리치료, 원예치료를 진행합니다. 언어적 한계를 극복하는 다채로운 매체를 사용해 따뜻한 위안을 전합니다.",
      tags: ["#심리치료", "#미술치료", "#원예치료", "#예술치료"]
    }
  ];

  return (
    <section id="healing-classes" className="bg-slate-50 py-24 border-t border-b border-slate-100">
      <div className="section-container">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[#004D40] font-bold mb-4 tracking-widest uppercase text-sm">Healing & Art Class Guide</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 break-keep">
              공예수업 및 예술치료 단체 출강 안내
            </h3>
            <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed break-keep text-balance text-base md:text-lg">
              한국공예치료사협회 K-Hand는 수년간 쌓아온 <strong>공예치료, 예술치료, 힐링공예</strong> 기획 노하우를 바탕으로 전국의 기업, 학교, 복지시설에 최적화된 맞춤형 전문 교육 및 심리치유 프로그램을 운영하고 있습니다. 마음을 보듬고 치유하는 데 집중된 고품격 커리큘럼을 직접 확인해보세요.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {categories.map((cat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="bg-white p-8 rounded-[32px] shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all border border-slate-100/50 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-bold text-[#004D40] tracking-wider uppercase bg-[#004D40]/5 px-3.5 py-1.5 rounded-full inline-block mb-4">
                    {cat.subtitle}
                  </span>
                  <h4 className="text-xl font-extrabold text-slate-900 mb-4 break-keep">{cat.title}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 break-keep">{cat.desc}</p>
                </div>
                
                <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-50">
                  {cat.tags.map((tag, ti) => (
                    <span key={ti} className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const FAQ = ({ onOpenApply }: { onOpenApply: () => void }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      category: "수업 안내",
      question: "공예치료 수업은 손재주가 없거나 공예가 처음이어도 참여할 수 있나요?",
      answer: "네, 물론입니다. 공예치료는 작품의 기교나 완성도를 평가하는 수업이 아니라, 손으로 재료를 만지고 집중하는 과정 자체를 통해 감정을 표현하고 마음의 안정을 얻는 심리치유 활동입니다. 남녀노소 누구나 쉽고 편안하게 몰입할 수 있도록 대상별 눈높이에 맞춘 교구와 키트를 제공합니다."
    },
    {
      category: "출강 및 신청",
      question: "기업 워크숍, 학교, 복지관 등 기관 단체 출강은 어떻게 신청하나요?",
      answer: "하단 '문의 & 상담' 영역의 카카오톡 1:1 상담(ID: K-HAND), 전화·문자(010-2440-7666), 또는 이메일(nanalaa@naver.com)을 통해 기관명, 희망 일정, 참여 대상 및 인원, 프로그램 목적을 남겨주시면 대상과 예산에 최적화된 맞춤형 커리큘럼을 제안해 드립니다."
    },
    {
      category: "재료 및 키트",
      question: "수업에 필요한 공예 재료와 도구는 별도로 준비해야 하나요?",
      answer: "협회에서 진행하는 모든 교육 과정 및 기관 출강 프로그램은 검증된 고품질 재료와 도구가 포함된 전용 키트로 준비됩니다. 참여자나 기관에서 별도로 재료를 구비하실 필요가 없으며, 개인 실습용 공예 키트는 K-Hand 공식 온라인 쇼핑몰에서도 구매하실 수 있습니다."
    },
    {
      category: "자격증 과정",
      question: "공예심리사 자격증 과정은 어떤 분들에게 추천하며, 취득 후 활동은 어떻게 하나요?",
      answer: "심리·상담·예술치료 분야 종사자, 사회복지사, 교사, 평생교육 강사뿐만 아니라 공예를 매개로 한 마음돌봄 전문가로 성장하고 싶은 성인 누구나 수강하실 수 있습니다. 자격 취득 후에는 학교, 기업, 복지시설, 문화센터 등에서 전문 강사로 출강하실 수 있도록 협회가 실전 노하우와 네트워크를 지원합니다."
    }
  ];

  return (
    <section id="faq" className="bg-white py-24 border-b border-slate-100">
      <div className="section-container">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[#004D40] font-bold mb-4 tracking-widest uppercase text-sm">Frequently Asked Questions</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 break-keep">
              자주 묻는 질문 (FAQ)
            </h3>
            <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed break-keep text-base md:text-lg">
              공예치료 프로그램 운영, 기관 단체 출강, 자격증 과정 신청과 관련하여 자주 문의하시는 내용을 모았습니다.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className={`rounded-[28px] border transition-all overflow-hidden ${
                    isOpen
                      ? 'bg-slate-50/80 border-primary/30 shadow-md'
                      : 'bg-white border-slate-200/80 hover:border-primary/20 shadow-sm'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full p-6 md:p-8 text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
                      <span className="text-xs font-bold text-[#004D40] bg-[#004D40]/10 px-3 py-1 rounded-full w-fit shrink-0">
                        {faq.category}
                      </span>
                      <span className="text-lg md:text-xl font-extrabold text-slate-900 break-keep leading-snug">
                        Q. {faq.question}
                      </span>
                    </div>
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all mt-0.5 ${
                        isOpen ? 'bg-primary text-white rotate-45' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Plus size={18} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 md:px-8 pb-6 md:pb-8 pt-2 border-t border-slate-200/60">
                          <p className="text-slate-600 text-sm md:text-base leading-relaxed break-keep">
                            {faq.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-12 p-8 rounded-[32px] bg-[#004D40]/5 border border-[#004D40]/10 flex flex-col sm:flex-row items-center justify-between gap-6"
          >
            <div className="text-center sm:text-left">
              <h4 className="text-lg font-extrabold text-slate-900 mb-1 break-keep">
                더 궁금하신 점이 있으신가요?
              </h4>
              <p className="text-sm text-slate-600 break-keep">
                교육과정 신청이나 맞춤형 출강 문의를 남겨주시면 담당자가 빠르게 안내해 드립니다.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenApply}
                className="bg-primary text-white px-6 py-3.5 rounded-2xl font-bold text-sm hover:bg-primary-dark transition-all shadow-sm cursor-pointer"
              >
                교육·상담 신청하기
              </button>
              <a
                href="#contact"
                className="bg-white text-[#004D40] border border-[#004D40]/20 px-6 py-3.5 rounded-2xl font-bold text-sm hover:bg-white/80 transition-all cursor-pointer"
              >
                연락처 및 카톡 문의
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Certification = ({ config, onEditImage, onOpenApply, isAdmin, onOpenAdminView }: { config: any, onEditImage?: (field: string) => void, onOpenApply: () => void, isAdmin: boolean, onOpenAdminView: () => void }) => {
  return (
    <section id="certification" className="bg-[#004D40] py-24 text-white">
      <div className="section-container">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
            <motion.div 
               initial={{ opacity: 0, x: -30 }}
               whileInView={{ opacity: 1, x: 0 }}
               viewport={{ once: true }}
               className="flex-1"
            >
               <h2 className="text-primary-foreground/60 font-bold mb-3 tracking-widest uppercase">Professional</h2>
               <div className="inline-flex items-center gap-2 bg-white/10 border border-amber-300/40 text-amber-300 px-4 py-1.5 rounded-full text-xs font-extrabold mb-4">
                 <Award size={15} className="shrink-0" />
                 <span>민간자격 등록번호 제 2026-007480호</span>
               </div>
                 <h3 className="text-2xl md:text-3xl font-bold mb-8 break-keep">
                   공예심리사 자격증 과정{' '}
                   <motion.span 
                     animate={{ opacity: [1, 0, 1] }}
                     transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                     className="text-amber-300 ml-2"
                   >
                     2027년 3월 오픈
                   </motion.span>
                 </h3>
               <p className="text-white/70 text-base mb-10 leading-relaxed max-w-xl break-keep">
                  이론부터 실전 현장 적용까지, 전문 강사진의 노하우를 직접 전수받습니다. 
                  자격증 취득 후 활발한 활동을 하실 수 있도록 협회가 든든한 파트너가 됩니다.
               </p>
               <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    "기초 공예 이론 및 심리",
                    "재료별 맞춤 치유법",
                    "대상별 커뮤니케이션",
                    "프로그램 기획 및 운영"
                  ].map((item) => (
                    <div key={item} className="p-5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4">
                       <GraduationCap className="text-primary/60" size={20} />
                       <span className="font-medium break-keep">{item}</span>
                    </div>
                  ))}
               </div>
               <div className="flex flex-wrap gap-4 mt-12">
                 <button 
                  onClick={() => {
                    onOpenApply();
                  }}
                  className="bg-white text-[#004D40] px-10 py-4 rounded-2xl font-bold hover:bg-white/90 active:scale-95 transition-all shadow-xl cursor-pointer"
                 >
                    교육과정 신청하기
                 </button>

                 {isAdmin && (
                   <button 
                    onClick={onOpenAdminView}
                    className="bg-primary/20 text-primary border border-primary/30 px-10 py-4 rounded-2xl font-bold hover:bg-primary/30 active:scale-95 transition-all shadow-xl cursor-pointer flex items-center gap-2"
                   >
                      <ClipboardList size={20} />
                      신청 목록 확인
                   </button>
                 )}
               </div>
            </motion.div>
            
            <div className="flex-1 w-full max-w-lg">
                <motion.div 
                   initial={{ opacity: 0, scale: 0.9, x: 40 }}
                   whileInView={{ opacity: 1, scale: 1, x: 0 }}
                   viewport={{ once: true }}
                   transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                   className="aspect-square relative bg-slate-100 cursor-pointer group"
                   onClick={() => onEditImage && onEditImage('certificationImage')}
                >
                   <motion.img 
                    src={config?.certificationImage || "https://images.unsplash.com/photo-1513519245088-0e12902e15cb?auto=format&fit=crop&q=80&w=800"} 
                    className="w-full h-full object-cover rounded-[56px]" 
                    referrerPolicy="no-referrer" 
                    alt="자격증 취득 공예치료사 자격 과정 실습"
                    loading="lazy"
                    decoding="async"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                   />
                   {onEditImage && (
                    <div className="absolute bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-2xl flex items-center gap-2 font-bold text-sm">
                      <ImageIcon size={20} />
                      <span className="sm:inline hidden">사진 변경</span>
                    </div>
                   )}
                </motion.div>
            </div>
        </div>
      </div>
    </section>
  );
};

const Gallery = ({ items, isAdmin, onDelete, onEdit, onAdd, user, onLogin }: { items: any[], isAdmin: boolean, onDelete: (id: string) => void, onEdit: (item: any) => void, onAdd: () => void, user: any, onLogin: () => void }) => {
  return (
    <section id="association-gallery" className="bg-white py-24">
      <div className="section-container">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-6">
          <div className="text-left">
            <h2 className="h2-title">협회 활동</h2>
          </div>
          <button 
            onClick={user ? (isAdmin ? onAdd : () => alert('관리자 권한이 필요합니다.')) : onLogin}
            className="bg-primary text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-95"
          >
            <Plus size={20} />
            <span>활동 사진 추가</span>
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {items.map((img, i) => {
            const itemId = img.id || `gallery_${i}`;
            return (
              <motion.div 
                key={itemId} 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="aspect-square rounded-2xl overflow-hidden cursor-pointer relative group bg-slate-100 shadow-sm"
                onClick={() => isAdmin && onEdit({ ...img, id: itemId })}
              >
                 <motion.img 
                   src={img.src || undefined} 
                   className="w-full h-full object-cover" 
                   referrerPolicy="no-referrer" 
                   alt={`${img.title || "한국공예치료사협회"} - 공예치료 활동 사진`}
                   loading="lazy"
                   decoding="async"
                   animate={{ scale: [1, 1.05, 1] }}
                   transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                   whileHover={{ scale: 1.08 }}
                 />
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="text-white font-bold border-2 border-white px-4 py-2 text-center text-sm">{img.title}</span>
                    {isAdmin && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/25 backdrop-blur-md px-3 py-1 rounded-full text-[11px] text-white font-medium">
                        클릭하여 수정
                      </div>
                    )}
                 </div>
                 {isAdmin && (
                   <button 
                     type="button"
                     onClick={(e) => { 
                       e.stopPropagation(); 
                       onDelete(itemId); 
                     }}
                     className="absolute top-2.5 right-2.5 p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg z-30 transition-transform hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center"
                     title="활동 사진 삭제"
                   >
                     <Trash2 size={16} />
                   </button>
                 )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const NoticeDetailModal = ({ 
  isOpen, 
  onClose, 
  notice 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  notice: any; 
}) => {
  if (!isOpen || !notice) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[32px] p-8 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <span className="text-primary bg-primary/10 px-3 py-1 rounded-lg text-xs font-bold">{notice.badge}</span>
            <span className="text-slate-400 font-medium text-sm">{notice.date}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
        </div>
        
        <h3 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-100 pb-6 break-keep">{notice.title}</h3>
        
        <div className="text-slate-700 leading-loose whitespace-pre-wrap min-h-[200px] break-keep">
          {notice.content || "상세 내용이 없습니다."}
        </div>
        
        <div className="mt-12 flex justify-center">
          <button 
            onClick={onClose}
            className="px-12 py-4 rounded-2xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all"
          >
            목록으로 돌아가기
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AdminViewApplicationsModal = ({
  isOpen,
  onClose
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadApps();
    }
  }, [isOpen]);

  const loadApps = async () => {
    setLoading(true);
    const data = await getApplications();
    setApps(data);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    await deleteApplication(id);
    setConfirmDeleteId(null);
    loadApps();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[40px] p-8 md:p-12 w-full max-w-4xl shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">신청 현황 관리</h3>
            <p className="text-slate-400 mt-2 font-medium">실시간으로 접수된 교육 신청 목록입니다.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 bg-slate-50 rounded-full"><X size={28} /></button>
        </div>
        
        {loading ? (
          <div className="py-20 text-center text-slate-400">데이터를 불러오는 중...</div>
        ) : apps.length === 0 ? (
          <div className="py-20 text-center text-slate-400">접수된 신청 내역이 없습니다.</div>
        ) : (
          <div className="space-y-4">
            {apps.map((app) => (
              <div key={app.id} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 hover:border-primary/20 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold mb-2 inline-block">
                      {app.program}
                    </span>
                    <h4 className="text-xl font-bold text-slate-800">{app.name}</h4>
                  </div>
                  {confirmDeleteId === app.id ? (
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => handleDelete(app.id)}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-all cursor-pointer shadow-sm"
                      >
                        삭제
                      </button>
                      <button 
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 text-xs font-bold text-slate-500 bg-slate-200 rounded-xl hover:bg-slate-300 transition-all cursor-pointer"
                      >
                        취소
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setConfirmDeleteId(app.id)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                      title="신청 내역 삭제"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-500 mb-4">
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-primary shrink-0" />
                    <span className="font-semibold text-slate-700">{app.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-primary shrink-0" />
                    <span>{app.email || "미입력"}</span>
                  </div>
                </div>
                {app.message && (
                  <div className="bg-white p-5 rounded-2xl text-sm text-slate-700 leading-relaxed border border-slate-100 whitespace-pre-line">
                    {app.message}
                  </div>
                )}
                <div className="mt-4 text-[10px] text-slate-300 font-mono">
                  접수일시: {app.createdAt?.toDate ? app.createdAt.toDate().toLocaleString() : '정보 없음'}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

const ApplicationFormModal = ({
  isOpen,
  onClose
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('');
  const [schedule, setSchedule] = useState('평일·주말 모두 가능');
  const [experiences, setExperiences] = useState<string[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [channel, setChannel] = useState('');
  const [note, setNote] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const scheduleOptions = [
    '평일반',
    '주말반',
    '평일·주말 모두 가능'
  ];

  const experienceOptions = [
    '관련 경험 없음',
    '공예·미술 관련 경험',
    '심리·상담·예술치료 관련 경험',
    '강의 및 프로그램 운영 경험'
  ];

  const reasonOptions = [
    '전문성 향상 및 자기계발',
    '학교·복지관·기관 강의 활동',
    '공예심리 프로그램 운영',
    '새로운 진로 탐색'
  ];

  const channelOptions = [
    '네이버 검색',
    '인스타그램·스레드',
    '블로그',
    '지인 소개',
    '기타'
  ];

  const toggleExperience = (option: string) => {
    if (option === '관련 경험 없음') {
      setExperiences(prev => prev.includes('관련 경험 없음') ? [] : ['관련 경험 없음']);
      return;
    }
    setExperiences(prev => {
      const filtered = prev.filter(item => item !== '관련 경험 없음');
      return filtered.includes(option)
        ? filtered.filter(item => item !== option)
        : [...filtered, option];
    });
  };

  const toggleReason = (option: string) => {
    setReasons(prev =>
      prev.includes(option) ? prev.filter(item => item !== option) : [...prev, option]
    );
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setRegion('');
    setSchedule('평일·주말 모두 가능');
    setExperiences([]);
    setReasons([]);
    setChannel('');
    setNote('');
    setPrivacyAgreed(false);
    setErrorMsg('');
    setIsSubmitted(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !phone.trim() || !region.trim() || !schedule) {
      setErrorMsg('이름, 연락처, 거주지역, 희망 수업 일정은 필수 입력 항목입니다.');
      return;
    }
    if (!privacyAgreed) {
      setErrorMsg('수강 안내 및 상담을 위한 개인정보 수집·이용에 동의해 주세요.');
      return;
    }

    const formattedMessage = [
      `• 거주지역: ${region.trim()}`,
      `• 희망 수업 일정: ${schedule}`,
      `• 관련 경험: ${experiences.length > 0 ? experiences.join(', ') : '미선택'}`,
      `• 참여 이유: ${reasons.length > 0 ? reasons.join(', ') : '미선택'}`,
      `• 알게 된 경로: ${channel || '미선택'}`,
      note.trim() ? `• 문의 및 참고사항: ${note.trim()}` : ''
    ].filter(Boolean).join('\n');

    setIsSubmitting(true);
    try {
      await addApplication({
        name: name.trim(),
        phone: phone.trim(),
        email: `${region.trim()} · ${schedule}`,
        program: '공예심리사 자격과정 (2027년 3월 초 개강)',
        message: formattedMessage
      });
      setIsSubmitted(true);
    } catch (err) {
      setErrorMsg('신청 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4 sm:p-6"
      onClick={handleClose}
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[36px] p-6 sm:p-10 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[92vh] relative"
      >
        {/* Modal Header */}
        <div className="flex justify-between items-start gap-4 pb-6 mb-6 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#004D40] bg-[#004D40]/10 px-3 py-1 rounded-full mb-2.5">
              <Award size={14} className="text-primary shrink-0" />
              <span>한국공예치료사협회 · 민간자격 등록번호 제 2026-007480호</span>
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight break-keep">
              공예심리사 자격과정 수강 신청
            </h3>
            <p className="text-sm sm:text-base text-primary font-extrabold mt-1.5 flex items-center gap-2">
              <span>2027년 3월 초 개강 예정 · 분당·강남</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 p-2 bg-slate-100 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X size={22} />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-12 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-primary/15 text-primary flex items-center justify-center mx-auto">
              <Check size={34} />
            </div>
            <h4 className="text-2xl font-black text-slate-900">
              수강 신청이 정상적으로 접수되었습니다!
            </h4>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-md mx-auto break-keep">
              남겨주신 연락처로 공예심리사 자격과정 상세 일정 및 안내를 순차적으로 연락드리겠습니다. 감사합니다.
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="px-10 py-4 rounded-2xl bg-[#004D40] text-white font-bold text-sm hover:bg-[#00382e] transition-all cursor-pointer shadow-lg"
              >
                확인 및 닫기
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* 1. 이름 & 2. 연락처 */}
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="block text-sm font-extrabold text-slate-800">
                  1. 이름 <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="성함을 입력해 주세요"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-extrabold text-slate-800">
                  2. 연락처 <span className="text-red-500">*</span>
                </label>
                <input 
                  type="tel" 
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-0000-0000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* 3. 거주지역 */}
            <div className="space-y-2">
              <label className="block text-sm font-extrabold text-slate-800">
                3. 거주지역 <span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="예: 성남시 분당구, 서울시 강남구 등"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all"
              />
            </div>

            {/* 4. 희망 수업 일정 */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label id="schedule-group-label" className="block text-sm font-extrabold text-slate-800">
                  4. 희망 수업 일정 <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-slate-400 font-semibold">1개 선택</span>
              </div>
              <div
                role="radiogroup"
                aria-labelledby="schedule-group-label"
                className="grid sm:grid-cols-3 gap-3"
              >
                {scheduleOptions.map((opt) => {
                  const selected = schedule === opt;
                  return (
                    <label
                      key={opt}
                      className={`group relative py-3.5 px-4 rounded-2xl text-sm border transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 select-none ${
                        selected
                          ? 'bg-gradient-to-br from-[#004D40] to-[#00695C] text-white border-[#004D40] font-extrabold ring-4 ring-[#004D40]/15 shadow-lg shadow-[#004D40]/20 scale-[1.02]'
                          : 'bg-slate-50/90 text-slate-600 border-slate-200 font-semibold hover:border-[#004D40]/40 hover:bg-emerald-50/40 hover:text-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        name="schedule"
                        value={opt}
                        checked={selected}
                        onChange={() => setSchedule(opt)}
                        className="sr-only"
                      />
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                          selected
                            ? 'border-white bg-white shadow-sm'
                            : 'border-slate-300 bg-white group-hover:border-[#004D40]/50'
                        }`}
                      >
                        {selected ? (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                            className="w-2.5 h-2.5 rounded-full bg-[#004D40]"
                          />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-transparent group-hover:bg-[#004D40]/15 transition-colors" />
                        )}
                      </span>
                      <span className="break-keep">{opt}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 5. 공예·심리·상담 관련 경험 (복수 선택 가능) */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label className="block text-sm font-extrabold text-slate-800">
                  5. 공예·심리·상담 관련 경험
                </label>
                <span className="text-xs text-slate-400 font-semibold">중복 선택 가능</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {experienceOptions.map((opt) => {
                  const selected = experiences.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleExperience(opt)}
                      className={`py-3 px-4 rounded-2xl text-sm font-semibold border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        selected
                          ? 'bg-primary/10 text-[#004D40] border-primary font-bold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-primary/40'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        selected ? 'border-primary bg-primary text-white' : 'border-slate-300 bg-white'
                      }`}>
                        {selected && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="break-keep">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. 자격과정에 참여하려는 이유 (복수 선택 가능) */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label className="block text-sm font-extrabold text-slate-800">
                  6. 자격과정에 참여하려는 이유
                </label>
                <span className="text-xs text-slate-400 font-semibold">중복 선택 가능</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {reasonOptions.map((opt) => {
                  const selected = reasons.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleReason(opt)}
                      className={`py-3 px-4 rounded-2xl text-sm font-semibold border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        selected
                          ? 'bg-primary/10 text-[#004D40] border-primary font-bold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-primary/40'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        selected ? 'border-primary bg-primary text-white' : 'border-slate-300 bg-white'
                      }`}>
                        {selected && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="break-keep">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. 협회를 알게 된 경로 */}
            <div className="space-y-2.5">
              <label className="block text-sm font-extrabold text-slate-800">
                7. 협회를 알게 된 경로
              </label>
              <div className="flex flex-wrap gap-2">
                {channelOptions.map((opt) => {
                  const selected = channel === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setChannel(selected ? '' : opt)}
                      className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#004D40] text-white border-[#004D40] shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-primary/40'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 8. 문의사항 및 참고사항 (선택) */}
            <div className="space-y-2">
              <label className="block text-sm font-extrabold text-slate-800">
                8. 문의사항 및 참고사항 <span className="text-xs font-normal text-slate-400">(선택)</span>
              </label>
              <textarea 
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="궁금하신 점이나 참고사항이 있다면 자유롭게 적어주세요."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary focus:outline-none transition-all resize-none"
              />
            </div>

            {/* 개인정보 수집·이용 동의 */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setPrivacyAgreed(!privacyAgreed)}
                className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-left cursor-pointer hover:border-primary/40 transition-all"
              >
                <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  privacyAgreed ? 'bg-[#004D40] border-[#004D40] text-white' : 'bg-white border-slate-300'
                }`}>
                  {privacyAgreed && <Check size={14} strokeWidth={3} />}
                </span>
                <span className="text-xs sm:text-sm text-slate-700 font-semibold break-keep">
                  <strong className="text-[#004D40]">[필수]</strong> 수강 안내 및 상담을 위한 개인정보(이름, 연락처, 거주지역) 수집·이용에 동의합니다.
                </span>
              </button>
            </div>

            {errorMsg && (
              <p className="text-xs sm:text-sm font-bold text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                {errorMsg}
              </p>
            )}

            <button 
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 sm:py-5 rounded-2xl font-black text-base sm:text-lg text-white shadow-xl transition-all cursor-pointer ${
                isSubmitting
                  ? 'bg-slate-300'
                  : 'bg-[#004D40] hover:bg-[#00382e] shadow-[#004D40]/20 active:scale-[0.99]'
              }`}
            >
              {isSubmitting ? '접수 중...' : '수강 신청서 제출하기'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

const Notice = ({ 
  notices, 
  isAdmin, 
  onDelete, 
  onEdit,
  onAdd,
  onSelect 
}: { 
  notices: any[], 
  isAdmin: boolean, 
  onDelete: (id: string) => void,
  onEdit: (notice: any) => void,
  onAdd: () => void,
  onSelect: (notice: any) => void
}) => {
  const [showAll, setShowAll] = useState(false);
  const displayedNotices = showAll ? notices : notices.slice(0, 3);

  return (
    <section id="notice" className="bg-slate-50 py-24">
      <div className="section-container">
        <div className="max-w-4xl mx-auto shadow-2xl bg-white rounded-[40px] overflow-hidden transition-all duration-500">
            <div className="bg-primary p-6 sm:p-10 flex flex-wrap justify-between items-center text-white gap-4">
                <div className="flex items-center gap-2 sm:gap-6">
                  <h2 className="text-2xl sm:text-3xl font-bold whitespace-nowrap">공지사항</h2>
                  {isAdmin ? (
                    <button 
                      onClick={onAdd}
                      className="bg-white text-primary hover:bg-white/90 px-4 py-2 rounded-xl transition-all flex items-center gap-2 text-sm font-black shadow-lg"
                    >
                      <Plus size={20} />
                      <span>새 공지 등록</span>
                    </button>
                  ) : (
                    <div className="hidden sm:flex items-center gap-2 text-white/60 text-xs font-medium bg-black/10 px-3 py-1.5 rounded-full">
                      <ClipboardList size={14} />
                      <span>협회 소식 및 안내</span>
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setShowAll(!showAll)}
                  className="flex items-center gap-2 text-sm font-black bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all"
                >
                    {showAll ? '접기' : '전체보기'} <ChevronRight size={16} className={`transition-transform ${showAll ? 'rotate-90' : ''}`} />
                </button>
            </div>
            <div className="p-6 md:p-10 divide-y divide-slate-100">
                {displayedNotices.length > 0 ? displayedNotices.map((item, idx) => (
                    <div 
                      key={item.id || idx} 
                      className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 group cursor-pointer"
                      onClick={() => onSelect(item)}
                    >
                        <div className="flex items-center gap-4">
                            <span className="text-primary bg-primary/10 px-3 py-1 rounded-lg text-xs font-bold">{item.badge}</span>
                            <h4 className="text-lg font-bold text-slate-800 group-hover:text-primary transition-colors break-keep">{item.title}</h4>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-slate-400 font-medium text-sm">{item.date}</span>
                          {isAdmin && (
                            <div className="flex gap-1">
                               <button 
                                onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                                className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                                title="수정"
                              >
                                <Edit size={18} />
                              </button>
                              <button 
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  onDelete(item.id || item.title); 
                                }}
                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                title="삭제"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          )}
                        </div>
                    </div>
                )) : (
                  <div className="py-20 text-center text-slate-400 font-medium">등록된 공지사항이 없습니다.</div>
                )}
            </div>
        </div>
      </div>
    </section>
  );
};

const Mission = ({ config, onEditImage, onEditText }: { config: any, onEditImage?: (field: string) => void, onEditText?: (field: string, label: string) => void }) => {
  const missionTitle = (!config?.missionTitle || config?.missionTitle === "협회 소개") 
    ? "한국공예치료사협회" 
    : config.missionTitle;

  const missionSubtitle = config?.missionSubtitle || "공예를 매개로 마음을 이해하고,\n사람과 삶을 연결하는 공예심리를 연구합니다.";

  const defaultDesc = "본 협회는 심리학 및 예술치료 전문 전공자들의 학문적 이론과 임상적 지식을 바탕으로, 공예 매체의 심리적 기제를 정교하게 분석합니다. 대상과 환경에 체계적으로 맞춘 공예심리 프로그램을 연구·개발하며, 엄격한 교육과 현장 검증을 통해 공예심리 분야의 독보적인 전문성과 학문적 표준을 확립해 나가고 있습니다.";

  const missionDesc = (!config?.missionDesc || 
    config?.missionDesc.includes("삶의 온기를 회복하는 치유의 시간을 만들어갑니다") ||
    config?.missionDesc.includes("한국공예치료사협회는 공예를 매개로"))
    ? defaultDesc
    : config.missionDesc;

  return (
    <section id="mission" className="bg-[#004D40] py-24 text-white overflow-hidden relative">
      <div className="section-container relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* 좌측: 대표 이미지 & 협회장 소개 카드 */}
          <div className="lg:col-span-5 space-y-8">
            <div className="relative group">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className={`aspect-[4/3] rounded-[36px] overflow-hidden shadow-2xl relative ${onEditImage ? 'cursor-pointer' : ''}`}
                onClick={() => onEditImage && onEditImage('missionImage')}
              >
                 <motion.img 
                   src={config?.missionImage || "https://images.unsplash.com/photo-1544411047-c491e34a2450?auto=format&fit=crop&q=80&w=800"} 
                   className="w-full h-full object-cover" 
                   referrerPolicy="no-referrer" 
                   alt="협회 소개 사진"
                   animate={{ scale: [1, 1.05, 1] }}
                   transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                 />
                 {onEditImage && (
                    <div className="absolute bottom-5 right-5 bg-primary text-white px-3.5 py-2 rounded-full shadow-2xl flex items-center gap-2 font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      <ImageIcon size={16} />
                      <span>사진 변경</span>
                    </div>
                 )}
              </motion.div>
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/20 blur-3xl -z-10" />
            </div>

            {/* 대표 소개 카드 */}
            <motion.div 
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="rounded-3xl bg-white/5 border border-white/10 p-7 backdrop-blur-md shadow-xl relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-baseline gap-3">
                  <h4 className="text-2xl font-black text-white tracking-tight">나진선</h4>
                  <span className="text-sm font-bold text-[#FEE500]">한국공예치료사협회 대표</span>
                </div>
                <Award size={22} className="text-[#FEE500] shrink-0" />
              </div>
              
              <div className="w-10 h-0.5 bg-white/20 my-4" />

              <div className="space-y-2.5">
                {[
                  "예술학석사 (단국대학교 문화예술대학원 예술치료)",
                  "국가공인자격 임상심리사 취득",
                  "단국대학교 전통복식 전공 대학원 수학(修學)",
                  "한복학원 원장",
                  "아이랑TV 출연"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#FEE500] mt-2 shrink-0" />
                    <p className="text-sm text-white/90 font-medium leading-relaxed break-keep">{item}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
          
          {/* 우측: ABOUT US 본문 내용 */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-8"
          >
            <div className="flex items-center gap-2.5">
              <div className="h-0.5 w-6 bg-[#FEE500]" />
              <h2 className="text-[#FEE500] font-black tracking-widest text-sm uppercase">ABOUT THE ASSOCIATION</h2>
            </div>
            
            <div className="relative group/title inline-block w-full">
              <h3 className="text-4xl md:text-6xl font-black leading-tight tracking-tight break-keep text-white">
                {missionTitle}
              </h3>
              {onEditText && (
                <button 
                  onClick={() => onEditText('missionTitle', '협회 소개 제목 수정')} 
                  className="absolute -top-3 right-0 bg-white text-slate-700 p-2 rounded-full border border-slate-100 shadow-md hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer"
                  title="제목 수정"
                >
                  <Edit size={14} />
                </button>
              )}
            </div>

            {/* 슬로건 / 부제 박스 */}
            <div className="relative group/sub p-6 md:p-7 rounded-2xl bg-white/10 border-l-4 border-[#FEE500] border-y border-r border-white/15 backdrop-blur-md shadow-lg">
              <p className="text-xl md:text-2xl font-extrabold text-white leading-snug break-keep whitespace-pre-line">
                {missionSubtitle}
              </p>
              {onEditText && (
                <button 
                  onClick={() => onEditText('missionSubtitle', '소개 부제 수정')} 
                  className="absolute top-3 right-3 bg-white text-slate-700 p-1.5 rounded-full border border-slate-100 shadow-md hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer"
                  title="부제 수정"
                >
                  <Edit size={12} />
                </button>
              )}
            </div>

            {/* 본문 소개글 (글씨 크기 확대 및 핵심 차별점 강조) */}
            <div className="relative group/desc rounded-2xl bg-black/15 p-6 md:p-8 border border-white/10 backdrop-blur-sm">
              <p className="text-lg md:text-xl text-white/95 leading-loose break-keep font-medium">
                본 협회는{' '}
                <span className="text-white font-black underline decoration-[#FEE500] decoration-[3px] underline-offset-8">
                  심리학 및 예술치료 전문 전공자들
                </span>
                의{' '}
                <span className="text-white font-black underline decoration-[#FEE500] decoration-[3px] underline-offset-8">
                  학문적 이론
                </span>
                과{' '}
                <span className="text-white font-black underline decoration-[#FEE500] decoration-[3px] underline-offset-8">
                  임상적 지식
                </span>
                을 바탕으로, 공예 매체의 심리적 기제를 정교하게 분석합니다. 대상과 환경에 체계적으로 맞춘 공예심리 프로그램을 연구·개발하며, 엄격한 교육과 현장 검증을 통해 공예심리 분야의{' '}
                <span className="text-[#FEE500] font-black bg-[#FEE500]/15 px-2.5 py-1 rounded-lg border border-[#FEE500]/50 shadow-sm inline-block mx-1">
                  독보적인 전문성과 학문적 표준
                </span>
                을 확립해 나가고 있습니다.
              </p>
              {onEditText && (
                <button 
                  onClick={() => onEditText('missionDesc', '협회 소개 설명문 수정')} 
                  className="absolute top-4 right-4 bg-white text-slate-700 p-2 rounded-full border border-slate-100 shadow-md hover:text-primary transition-all hover:scale-110 flex items-center justify-center cursor-pointer"
                  title="설명문 수정"
                >
                  <Edit size={14} />
                </button>
              )}
            </div>

            {/* 일반 공예와의 차별점 3대 핵심 기둥 카드 (좌우 균형 및 차별성 부각) */}
            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4.5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap size={18} className="text-[#FEE500]" />
                  <span className="text-xs font-black text-[#FEE500] uppercase tracking-wider">차별점 01</span>
                </div>
                <h5 className="text-base font-bold text-white mb-1.5">학문적 이론</h5>
                <p className="text-xs text-white/75 leading-relaxed break-keep">
                  심리학과 예술치료의 정통 학문 체계로 공예 매체의 심리적 기제를 정밀 분석
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4.5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Award size={18} className="text-[#FEE500]" />
                  <span className="text-xs font-black text-[#FEE500] uppercase tracking-wider">차별점 02</span>
                </div>
                <h5 className="text-base font-bold text-white mb-1.5">임상적 지식</h5>
                <p className="text-xs text-white/75 leading-relaxed break-keep">
                  현장 임상 검증을 기반으로 생애주기별·대상별 최적화된 치유 프로그램 설계
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4.5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck size={18} className="text-[#FEE500]" />
                  <span className="text-xs font-black text-[#FEE500] uppercase tracking-wider">차별점 03</span>
                </div>
                <h5 className="text-base font-bold text-white mb-1.5">전문 전공자</h5>
                <p className="text-xs text-white/75 leading-relaxed break-keep">
                  단순 공예 체험을 넘어 심리치료 전공진이 수립한 독보적 표준과 엄격한 교육
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Contact = ({ 
  config, 
  onEditImage,
  onEditText,
  isAdmin,
  onOpenKakao
}: { 
  config: any, 
  onEditImage?: (field: string) => void,
  onEditText?: (field: string, label: string) => void,
  isAdmin?: boolean,
  onOpenKakao?: (e?: React.MouseEvent) => void
}) => {
  const kakaoUrl = config?.kakaoUrl || DEFAULT_KAKAO_URL;

  return (
    <section id="contact" className="bg-slate-50 py-24">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-5xl font-black mb-6 text-slate-900 tracking-tight break-keep">문의 & 상담</h2>
              <p className="text-lg text-slate-500 mb-12 leading-relaxed break-keep">
                궁금하신 점이 있다면 편하게 연락주세요.<br />
                전문 담당자가 친절하게 안내해 드립니다.
              </p>
              
              <div className="space-y-4">
                 <div className="flex items-center gap-6 p-6 rounded-3xl bg-white border border-slate-100 shadow-sm">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
                       <Phone size={28} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold mb-1">전화</p>
                      <div className="flex items-center gap-3">
                        <p className="text-2xl font-black text-slate-900">010-2440-7666</p>
                        <span className="text-sm text-slate-400 font-medium">(문자전용)</span>
                      </div>
                    </div>
                 </div>

                 {/* K-HAND 카카오톡 1:1 상담 바로가기 */}
                 <div className="relative group">
                   <a 
                     href={kakaoUrl} 
                     target="_blank" 
                     rel="noopener noreferrer"
                     onClick={(e) => {
                       if (onOpenKakao) {
                         onOpenKakao(e);
                       }
                     }}
                     className="flex items-center justify-between p-6 rounded-3xl bg-[#FEE500]/15 hover:bg-[#FEE500]/30 border border-[#FEE500]/60 shadow-sm transition-all block cursor-pointer"
                   >
                      <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-[#FEE500] rounded-2xl flex items-center justify-center text-[#371D1E] shadow-sm shrink-0">
                           <MessageCircle size={30} className="fill-[#371D1E]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs bg-[#371D1E] text-[#FEE500] px-2.5 py-0.5 rounded-full font-bold">1:1 실시간 상담</span>
                            <span className="text-xs text-amber-900 font-bold">카카오톡 채널</span>
                          </div>
                          <p className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors">
                            K-HAND 1:1 카카오톡 상담 바로가기
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            클릭 시 K-HAND 전용 1:1 상담 채팅방으로 바로 연결됩니다.
                          </p>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-[#371D1E] group-hover:scale-110 transition-transform shrink-0">
                        <ExternalLink size={20} />
                      </div>
                   </a>
                   {isAdmin && onEditText && (
                     <button
                       onClick={() => onEditText('kakaoUrl', '카카오톡 1:1 상담 링크 수정')}
                       className="absolute top-3 right-3 p-1.5 px-2.5 bg-slate-900 text-white rounded-xl opacity-70 hover:opacity-100 transition-opacity shadow-md text-xs flex items-center gap-1 z-10 cursor-pointer"
                       title="카톡 링크 수정"
                     >
                       <Edit size={13} />
                       <span className="text-[10px]">링크 수정</span>
                     </button>
                   )}
                 </div>
                 
                 <div className="flex items-center gap-6 p-6 rounded-3xl bg-white border border-slate-100 shadow-sm">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
                       <Mail size={28} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold mb-1">이메일</p>
                      <p className="text-xl font-bold text-slate-800">nanalaa@naver.com</p>
                    </div>
                 </div>

                 <div className="flex items-center gap-6 p-6 rounded-3xl bg-white border border-slate-100 shadow-sm">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
                       <MapPin size={28} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold mb-1">협회 주소</p>
                      <p className="text-lg md:text-xl font-bold text-slate-900 break-keep">
                        {config?.address || "성남시 분당구 돌마로80 2층 145호,146호"}
                      </p>
                    </div>
                 </div>

                 <div className="flex gap-4 pt-4">
                    <a 
                      href={kakaoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (onOpenKakao) {
                          onOpenKakao(e);
                        }
                      }}
                      className="w-14 h-14 bg-[#FEE500] rounded-2xl flex items-center justify-center text-[#371D1E] hover:scale-105 transition-all shadow-sm cursor-pointer"
                      title="K-HAND 1:1 카카오톡 상담 바로가기"
                    >
                        <MessageCircle size={24} className="fill-[#371D1E]" />
                    </a>
                    <a 
                      href="https://blog.naver.com/sewingtherapy" 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:text-primary transition-all shadow-sm"
                      title="네이버 블로그"
                    >
                        <BookOpen size={24} />
                    </a>
                    <a 
                      href="https://www.instagram.com/korea_hand_healing_art?igsh=cDl0cGFkN2twd2l6" 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:text-primary transition-all shadow-sm"
                      title="인스타그램"
                    >
                        <Instagram size={24} />
                    </a>
                 </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative group"
            >
               <div className="aspect-square bg-white p-4 rounded-[64px] shadow-2xl relative overflow-hidden">
                  <div className="w-full h-full rounded-[48px] overflow-hidden relative">
                    <motion.img 
                      src={config?.contactImage || "https://images.unsplash.com/photo-1544411047-c491e34a2450?auto=format&fit=crop&q=80&w=800"} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer" 
                      alt="공예치료 교육 상담 및 문의 안내"
                      loading="lazy"
                      decoding="async"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    />
                    {onEditImage && (
                      <div 
                        onClick={() => onEditImage('contactImage')}
                        className="absolute bottom-6 right-6 bg-[#004D40] text-white px-4 py-2 rounded-full shadow-2xl cursor-pointer flex items-center gap-2 font-bold text-xs"
                      >
                        <ImageIcon size={16} />
                        <span>메인 사진 변경</span>
                      </div>
                    )}
                  </div>
               </div>
               {/* Decorative floating balls */}
               <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl -z-10" />
            </motion.div>
        </div>
      </div>
    </section>
  );
};

const MaterialBanner = () => {
  return (
    <div className="bg-primary py-8 sm:py-12 border-t border-white/20 shadow-xl overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full bg-black/5 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row justify-between items-center text-white gap-8">
        <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <ShoppingBag className="text-yellow-400" size={32} />
            </div>
            <div>
              <p className="font-black text-2xl mb-1 tracking-tight">K-Hand 전용 쇼핑몰 OPEN</p>
              <p className="text-white/70 font-medium break-keep">협회가 검증한 고퀄리티 공예 재료와 키트를 만나보세요.</p>
            </div>
        </div>
        <a 
          href="https://mkt.shopping.naver.com/link/6878ed78af62921b08b9bd2c"
          target="_blank"
          rel="noreferrer"
          className="bg-white text-primary px-12 py-5 rounded-2xl font-black text-lg flex items-center gap-3 hover:bg-slate-100 transition-all hover:scale-105 shadow-2xl"
        >
          쇼핑몰 바로가기 <ExternalLink size={24} />
        </a>
      </div>
    </div>
  );
};

const KakaoModal = ({
  isOpen,
  onClose,
  kakaoUrl
}: {
  isOpen: boolean;
  onClose: () => void;
  kakaoUrl: string;
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText("K-HAND");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl border border-slate-100 relative overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-[#FEE500]" />
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FEE500] flex items-center justify-center text-[#371D1E] shadow-sm">
              <MessageCircle size={22} className="fill-[#371D1E]" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">카카오톡 1:1 상담 안내</h3>
              <p className="text-xs text-slate-500 font-medium">한국공예치료사협회 K-HAND</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* QR Code Section */}
        <div className="text-center mb-6">
          <div className="inline-block p-3.5 bg-white rounded-2xl border-2 border-[#FEE500] shadow-md mb-3">
            <img 
              src="/kakao_qr.png" 
              alt="한국공예치료사협회 K-HAND 카카오톡 QR코드" 
              className="w-44 h-44 mx-auto object-contain rounded-xl"
            />
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-900 bg-[#FEE500]/25 py-1.5 px-3.5 rounded-full w-fit mx-auto mb-2">
            <QrCode size={15} />
            <span>스마트폰 카메라로 스캔해 주세요</span>
          </div>
          <p className="text-xs text-slate-500 break-keep leading-relaxed">
            스마트폰 기본 카메라로 위 QR코드를 비추시면<br />
            <strong>대표님과의 1:1 카카오톡 상담창</strong>으로 바로 연결됩니다.
          </p>
        </div>

        {/* ID Copy Option */}
        <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400 font-bold mb-0.5">카카오톡 ID로 친구 추가 후 1:1 문의</p>
              <p className="text-lg font-black text-slate-900 tracking-wider">K-HAND</p>
            </div>
            <button
              type="button"
              onClick={handleCopyId}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                copied 
                  ? 'bg-emerald-500 text-white shadow-sm' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {copied ? (
                <>
                  <Check size={14} />
                  <span>복사완료!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>ID 복사</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            카카오톡 친구 목록 &gt; 우측 상단 친구 추가 &gt; <strong>ID로 추가</strong>
          </p>
        </div>

        {/* Direct Link Option */}
        <div className="space-y-2">
          <a
            href={kakaoUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 px-4 bg-[#FEE500] hover:bg-[#ebd300] text-[#371D1E] rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-sm block text-center"
          >
            <MessageCircle size={18} className="fill-[#371D1E]" />
            <span>스마트폰 또는 카톡 앱에서 열기</span>
            <ExternalLink size={14} />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium text-xs transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('khand_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [notices, setNotices] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';
    try {
      localStorage.setItem('khand_theme', isDark ? 'dark' : 'light');
    } catch {}
  }, [isDark]);
  
  // Custom Edit States
  const [isKakaoModalOpen, setIsKakaoModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isAdminViewModalOpen, setIsAdminViewModalOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<any>(null);
  const [editTarget, setEditTarget] = useState<{ field: string, title: string, value: any, isProgram?: boolean } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    isOpen: boolean;
    type: 'gallery' | 'notice';
    id: string;
    title?: string;
    description?: string;
  } | null>(null);

  useEffect(() => {
    console.log("App loaded - K-Hand Association - Production Mode");
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      // Hardcoded admin for simplicity as requested/typical for these applets
      setIsAdmin(u?.email?.toLowerCase() === 'rahjinsun76@gmail.com');
    });
    return () => unsub();
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (notices && notices.length > 0) {
      localStorage.setItem('khand_notices_cache', JSON.stringify(notices));
    }
  }, [notices]);

  useEffect(() => {
    if (gallery && gallery.length > 0) {
      localStorage.setItem('khand_gallery_cache', JSON.stringify(gallery));
    }
  }, [gallery]);

  useEffect(() => {
    if (config && Object.keys(config).length > 0) {
      localStorage.setItem('khand_config_cache', JSON.stringify(config));
    }
  }, [config]);

  useEffect(() => {
    // 1. Instantly load from localStorage for lightning fast render
    const cachedNotices = localStorage.getItem('khand_notices_cache');
    const cachedGallery = localStorage.getItem('khand_gallery_cache');
    const cachedConfig = localStorage.getItem('khand_config_cache');

    if (cachedNotices) {
      try { 
        const parsed = JSON.parse(cachedNotices);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNotices(parsed.map((item: any, idx: number) => ({
            ...item,
            id: item.id || `notice_default_${idx + 1}`
          })));
        } else {
          setNotices(DEFAULT_NOTICES);
        }
      } catch (e) {
        setNotices(DEFAULT_NOTICES);
      }
    } else {
      setNotices(DEFAULT_NOTICES);
    }

    if (cachedGallery) {
      try { 
        const parsed = JSON.parse(cachedGallery);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGallery(parsed.map((item: any, idx: number) => ({
            ...item,
            id: item.id || `gallery_default_${idx + 1}`
          })));
        } else {
          setGallery(DEFAULT_GALLERY);
        }
      } catch (e) {
        setGallery(DEFAULT_GALLERY);
      }
    } else {
      setGallery(DEFAULT_GALLERY);
    }

    if (cachedConfig) {
      try {
        const parsedConfig = JSON.parse(cachedConfig);
        if (parsedConfig && Object.keys(parsedConfig).length > 0) {
          setConfig(parsedConfig);
        }
      } catch (e) {}
    }

    // 2. Fetch from Firestore safely and gracefully merged
    const fetchData = async () => {
      try {
        let n: any[] = [];
        try {
          n = await getNotices();
        } catch (e) {
          console.warn("Could not fetch notices from Firestore, using cache:", e);
        }

        let g: any[] = [];
        try {
          g = await getGallery();
        } catch (e) {
          console.warn("Could not fetch gallery from Firestore, using cache:", e);
        }

        let c: any = null;
        try {
          c = await getMainConfig();
        } catch (e) {
          console.warn("Could not fetch config from Firestore, using cache:", e);
        }

        if (n && n.length > 0) {
          const processedNotices = n.map(item => {
            if (item.title === "홈페이지 오픈") {
              return { ...item, title: "2026년 하반기 자격증과정 오픈" };
            }
            return item;
          });
          setNotices(processedNotices);
        }

        if (g && g.length > 0) {
          setGallery(g);
        }

        if (c) {
          setConfig(c);
        }
      } catch (err) {
        console.error("Failed to fetch data gracefully", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Login failed", err);
    }
  };

  const handleLogout = () => auth.signOut();

  const handleOpenKakao = (e?: React.MouseEvent) => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (!isMobile) {
      if (e) e.preventDefault();
      setIsKakaoModalOpen(true);
    }
  };

  const handleAddNotice = () => {
    setEditTarget({ 
      field: 'newNotice', 
      title: "공지사항 추가 (제목|배지|상세내용)", 
      value: "",
      isNotice: true
    } as any);
    setIsEditModalOpen(true);
  };

  const handleAddGalleryItem = () => {
    setEditTarget({ 
      field: 'newGallery', 
      title: "갤러리 추가 (제목|카테고리|이미지URL)", 
      value: "",
      isGallery: true
    } as any);
    setIsEditModalOpen(true);
  };

  const handleDeleteNotice = (id: string) => {
    if (!id) return;
    setDeleteTarget({
      isOpen: true,
      type: 'notice',
      id,
      title: "공지사항 삭제",
      description: "선택하신 공지사항을 삭제하시겠습니까?"
    });
  };

  const handleDeleteGalleryItem = (id: string) => {
    if (!id) return;
    setDeleteTarget({
      isOpen: true,
      type: 'gallery',
      id,
      title: "활동 사진 삭제",
      description: "선택하신 협회 활동 사진을 삭제하시겠습니까? 삭제 즉시 갤러리 목록에서 제외됩니다."
    });
  };

  const executeConfirmDelete = async () => {
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;

    if (type === 'gallery') {
      const nextGallery = gallery.filter((item, idx) => 
        item.id !== id && item.src !== id && `gallery_${idx}` !== id
      );
      setGallery(nextGallery);
      localStorage.setItem('khand_gallery_cache', JSON.stringify(nextGallery));

      try {
        await deleteGalleryItem(id);
      } catch (err) {
        console.warn("Firestore delete gallery item skipped or cached:", err);
      }
    } else if (type === 'notice') {
      const nextNotices = notices.filter(n => n.id !== id);
      setNotices(nextNotices);
      localStorage.setItem('khand_notices_cache', JSON.stringify(nextNotices));

      try {
        await deleteNotice(id);
      } catch (err) {
        console.warn("Firestore delete notice skipped or cached:", err);
      }
    }

    setDeleteTarget(null);
  };

  const handleEditConfigImage = (field: string) => {
    setEditTarget({ 
      field, 
      title: "이미지 변경", 
      value: config?.[field] || "" 
    });
    setIsEditModalOpen(true);
  };

  const handleEditText = (field: string, title: string) => {
    setEditTarget({ 
      field, 
      title, 
      value: config?.[field] || "" 
    });
    setIsEditModalOpen(true);
  };

  const handleEditProgramImage = (id: number) => {
    setEditTarget({ 
      field: id.toString(), 
      title: `${id}번 프로그램 이미지 변경`, 
      value: config?.programImages?.[id] || "",
      isProgram: true
    });
    setIsEditModalOpen(true);
  };

  const handleEditProgramTitle = (id: number) => {
    const defaultTitle = id === 1 ? "성인대상" : id === 2 ? "아동·청소년 대상" : "시니어 대상";
    setEditTarget({
      field: id.toString(),
      title: `${id}번 프로그램 제목 수정`,
      value: config?.programTitles?.[id] || defaultTitle,
      isProgramTitle: true
    } as any);
    setIsEditModalOpen(true);
  };

  const handleEditProgramBullets = (id: number) => {
    const defaultBullets = id === 1 
      ? ["스트레스 완화와 정서 안정", "공예 활동을 통한 집중과 마음 환기", "편안한 소통과 심리적 휴식"]
      : id === 2 
      ? ["정서 안정과 심리적 지지", "자존감 및 자기표현 향상", "협동심과 사회성 발달"]
      : ["인지 자극과 집중력 향상", "손작업을 통한 정서 안정", "사회적 교류와 활기찬 여가 활동"];

    const currentBullets = config?.programBullets?.[id] || defaultBullets;
    setEditTarget({
      field: id.toString(),
      title: `${id}번 프로그램 특징(줄 바꿈으로 구분) 수정`,
      value: currentBullets.join('\n'),
      isProgramBullets: true
    } as any);
    setIsEditModalOpen(true);
  };

  const handleEditNotice = (notice: any) => {
    setEditTarget({
      field: notice.id,
      title: "공지사항 수정",
      value: {
        title: notice.title,
        badge: notice.badge,
        content: notice.content || ""
      },
      isNotice: true
    } as any);
    setIsEditModalOpen(true);
  };

  const handleAddGallery = () => {
    setEditTarget({
      field: 'new',
      title: '새 활동 사진 추가',
      value: '',
      isGallery: true
    });
    setIsEditModalOpen(true);
  };

  const handleEditGallery = (item: any) => {
    setEditTarget({
      field: item.id || 'dynamic-new', // Use a special marker if it's a default item being "edited"
      title: '협회 활동 사진 수정',
      value: item.src,
      item: item,
      isGallery: true
    });
    setIsEditModalOpen(true);
  };

  const saveEdit = async (data: any) => {
    if (!editTarget) return;
    
    if ((editTarget as any).isGallery) {
      const newImgUrl = data;
      let nextGallery = [...gallery];
      
      if (editTarget.field === 'new' || editTarget.field === 'dynamic-new') {
        const newItem = { id: 'local_' + Date.now(), src: newImgUrl, title: '협회 활동', category: '전체' };
        nextGallery = [newItem, ...gallery];
        setGallery(nextGallery);
        try {
          await addGalleryItem({ src: newImgUrl, title: '협회 활동', category: '전체' });
        } catch (e) {
          console.warn("Firestore addGalleryItem failed, relying on local cache:", e);
        }
      } else if (editTarget.field) {
        nextGallery = gallery.map(item => {
          if (item.id === editTarget.field) {
            return { ...item, src: newImgUrl };
          }
          return item;
        });
        setGallery(nextGallery);
        try {
          await updateGalleryItem(editTarget.field, { src: newImgUrl });
        } catch (e) {
          console.warn("Firestore updateGalleryItem failed, relying on local cache:", e);
        }
      }
      
    } else if ((editTarget as any).isNotice) {
      const { title, badge, content } = data;
      if (!title || !badge) {
        alert("제목과 배지는 필수 항목입니다.");
        return;
      }
      
      let nextNotices = [...notices];
      if (editTarget.field === 'newNotice') {
        const date = new Date().toISOString().split('T')[0].replace(/-/g, '.');
        const newNoticeItem = { id: 'local_notice_' + Date.now(), title, date, badge, content: content || "" };
        nextNotices = [newNoticeItem, ...notices];
        setNotices(nextNotices);
        try {
          await addNotice({ title, date, badge, content: content || "" });
        } catch (err) {
          console.warn("Firestore addNotice failed, relying on local cache:", err);
        }
      } else {
        nextNotices = notices.map(n => {
          if (n.id === editTarget.field) {
            return { ...n, title, badge, content: content || "" };
          }
          return n;
        });
        setNotices(nextNotices);
        try {
          await updateNotice(editTarget.field, { title, badge, content: content || "" });
        } catch (err) {
          console.warn("Firestore updateNotice failed, relying on local cache:", err);
        }
      }
      
    } else {
      let newConfig;
      if (editTarget.isProgram) {
        const programImages = { ...(config?.programImages || {}) };
        programImages[editTarget.field] = data;
        newConfig = { ...config, programImages };
      } else if ((editTarget as any).isProgramTitle) {
        const programTitles = { ...(config?.programTitles || {}) };
        programTitles[editTarget.field] = data;
        newConfig = { ...config, programTitles };
      } else if ((editTarget as any).isProgramBullets) {
        const programBullets = { ...(config?.programBullets || {}) };
        programBullets[editTarget.field] = data.split('\n').map((line: string) => line.trim()).filter(Boolean);
        newConfig = { ...config, programBullets };
      } else {
        newConfig = { ...config, [editTarget.field]: data };
      }
      
      // Update UI first
      setConfig(newConfig);
      try {
        await updateMainConfig(newConfig);
      } catch (err) {
        console.warn("Firestore updateMainConfig failed, relying on local cache:", err);
      }
    }
    setIsEditModalOpen(false);
  };

  return (
    <div className="min-h-screen selection:bg-primary/20">
      <Navbar 
        user={user} 
        onLogin={handleLogin} 
        onLogout={handleLogout} 
        isAdmin={isAdmin}
        onOpenAdminView={() => setIsAdminViewModalOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark(prev => !prev)}
      />
      
      {/* Mobile-Friendly Main Content Area */}
      <main className="flex-grow">
        <Hero 
          config={config} 
          onEditImage={isAdmin ? handleEditConfigImage : undefined} 
          onEditText={isAdmin ? handleEditText : undefined} 
        />
        <Mission 
          config={config} 
          onEditImage={isAdmin ? handleEditConfigImage : undefined} 
          onEditText={isAdmin ? handleEditText : undefined} 
        />
        <About 
          config={config} 
          onEditImage={isAdmin ? handleEditConfigImage : undefined} 
          onEditText={isAdmin ? handleEditText : undefined} 
        />
        <Programs 
          config={config} 
          onEditProgramImage={isAdmin ? handleEditProgramImage : undefined} 
          onEditProgramTitle={isAdmin ? handleEditProgramTitle : undefined}
          onEditProgramBullets={isAdmin ? handleEditProgramBullets : undefined}
        />
        <Curriculum onOpenApply={() => setIsApplyModalOpen(true)} />
        <HealingClasses />
        <FAQ onOpenApply={() => setIsApplyModalOpen(true)} />
        <Certification 
          config={config} 
          onEditImage={isAdmin ? handleEditConfigImage : undefined} 
          onOpenApply={() => setIsApplyModalOpen(true)}
          isAdmin={isAdmin}
          onOpenAdminView={() => setIsAdminViewModalOpen(true)}
        />
        <Gallery 
          items={gallery} 
          isAdmin={isAdmin} 
          onDelete={handleDeleteGalleryItem} 
          onEdit={handleEditGallery}
          onAdd={handleAddGallery}
          user={user}
          onLogin={handleLogin}
        />
        <Notice 
          notices={notices} 
          isAdmin={isAdmin} 
          onDelete={handleDeleteNotice} 
          onEdit={handleEditNotice}
          onAdd={handleAddNotice}
          onSelect={(notice) => {
            setSelectedNotice(notice);
            setIsDetailModalOpen(true);
          }}
        />
        <MaterialBanner />
        <Contact 
          config={config} 
          onEditImage={isAdmin ? handleEditConfigImage : undefined} 
          onEditText={isAdmin ? handleEditText : undefined}
          isAdmin={isAdmin}
          onOpenKakao={handleOpenKakao}
        />
      </main>
      
      <footer className="bg-slate-950 text-white py-20">
        <div className="section-container !py-0">
           <div className="grid md:grid-cols-3 gap-16 mb-16">
              <div>
                <h2 className="text-2xl font-black tracking-tighter mb-4">K-Hand</h2>
                <p className="text-slate-500 leading-relaxed max-w-xs break-keep mb-3">
                    한국공예치료사 협회는 공예를 통해 사람의 마음을 치유하고 더 나은 삶을 만드는 전문가 집단입니다.
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 break-keep mb-2">
                  <MapPin size={14} className="text-primary shrink-0" />
                  <span>{config?.address || "성남시 분당구 돌마로80 2층 145호,146호"}</span>
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 break-keep">
                  <Award size={14} className="text-primary shrink-0" />
                  <span>민간자격 등록번호 제 2026-007480호 (공예심리사)</span>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-8 md:col-span-2">
                 <div>
                    <h5 className="font-bold mb-6 text-primary">Quick Links</h5>
                    <ul className="space-y-4 text-slate-400 font-medium">
                        <li><a href="#mission" className="hover:text-white transition-colors">협회소개</a></li>
                        <li><a href="#about" className="hover:text-white transition-colors">공예치료</a></li>
                        <li><a href="#programs" className="hover:text-white transition-colors">프로그램</a></li>
                        <li><a href="#certification" className="hover:text-white transition-colors">자격증과정</a></li>
                    </ul>
                 </div>
                 <div>
                    <h5 className="font-bold mb-6 text-primary">Support</h5>
                    <ul className="space-y-4 text-slate-400 font-medium">
                        <li><a href="#notice" className="hover:text-white transition-colors">공지사항</a></li>
                        <li><a href="#contact" className="hover:text-white transition-colors">문의하기</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">개인정보처리방침</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">이용약관</a></li>
                    </ul>
                 </div>
              </div>
           </div>
           
            <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-600 text-sm font-bold">
             <p>© 2026 한국공예치료사 협회 K-Hand. All rights reserved.</p>
             <div className="flex gap-6 items-center">
                <a href={config?.kakaoUrl || DEFAULT_KAKAO_URL} target="_blank" rel="noopener noreferrer" onClick={handleOpenKakao} title="K-HAND 1:1 카카오톡 상담 바로가기" className="hover:text-[#FEE500] transition-colors cursor-pointer"><MessageCircle size={20} className="fill-current" /></a>
                <a href="https://blog.naver.com/sewingtherapy" target="_blank" rel="noreferrer" title="네이버 블로그" className="hover:text-white transition-colors"><BookOpen size={20} /></a>
                <a href="https://www.instagram.com/korea_hand_healing_art?igsh=cDl0cGFkN2twd2l6" target="_blank" rel="noreferrer" title="인스타그램" className="hover:text-white transition-colors"><Instagram size={20} /></a>
             </div>
           </div>
        </div>
      </footer>

      {/* 우측 하단 플로팅 카카오톡 1:1 상담 버튼 */}
      <aside aria-label="카카오톡 1:1 실시간 상담">
        <a
          href={config?.kakaoUrl || DEFAULT_KAKAO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpenKakao}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 active:scale-95 transition-all cursor-pointer"
          title="K-HAND 1:1 카카오톡 상담 바로가기"
        >
          <span className="hidden sm:flex items-center gap-1.5 bg-[#371D1E] text-white text-xs font-bold px-3.5 py-2 rounded-full shadow-2xl opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0 pointer-events-none border border-[#FEE500]/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            1:1 카톡 상담하기
          </span>
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#FEE500] text-[#371D1E] shadow-2xl hover:shadow-[0_8px_25px_rgba(254,229,0,0.6)] hover:scale-108 transition-all flex items-center justify-center border-2 border-white/80 cursor-pointer">
            <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#371D1E]">
              <path d="M12 3C6.477 3 2 6.477 2 10.767c0 2.766 1.83 5.19 4.606 6.518-.2.748-.727 2.709-.76 2.86-.052.236.086.324.221.233.177-.118 2.824-1.918 3.273-2.228.81.116 1.653.178 2.51.178 5.523 0 10-3.477 10-7.767C22 6.477 17.523 3 12 3z"/>
              <text x="12" y="11.5" textAnchor="middle" dominantBaseline="central" fill="#FEE500" fontSize="5" fontWeight="900" fontFamily="sans-serif">TALK</text>
            </svg>
          </div>
        </a>
      </aside>

      <KakaoModal 
        isOpen={isKakaoModalOpen}
        onClose={() => setIsKakaoModalOpen(false)}
        kakaoUrl={config?.kakaoUrl || DEFAULT_KAKAO_URL}
      />

      <NoticeDetailModal 
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        notice={selectedNotice}
      />

      <ApplicationFormModal 
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
      />

      <AdminViewApplicationsModal 
        isOpen={isAdminViewModalOpen}
        onClose={() => setIsAdminViewModalOpen(false)}
      />

      <EditModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={editTarget?.title || ""}
        initialValue={editTarget?.value || ""}
        onSave={saveEdit}
        onDelete={
          (editTarget as any)?.isGallery && editTarget?.field !== 'new'
            ? () => {
                const targetId = (editTarget as any).item?.id || editTarget?.field;
                setIsEditModalOpen(false);
                handleDeleteGalleryItem(targetId);
              }
            : undefined
        }
        isNotice={(editTarget as any)?.isNotice}
      />

      <ConfirmDeleteModal 
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={executeConfirmDelete}
        title={deleteTarget?.title}
        description={deleteTarget?.description}
      />
    </div>
  );
}
