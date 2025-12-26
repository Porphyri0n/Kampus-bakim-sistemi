
import React, { useState } from 'react';
import { CurrentUser } from '../types';
import { INITIAL_DATA } from '../constants';
import { Card, Button } from './UI';
import { LogIn, UserCircle, Briefcase, AlertCircle, UserPlus, User } from 'lucide-react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, setPersistence, browserLocalPersistence, browserSessionPersistence } from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';

interface LoginProps {
  onLogin: (user: CurrentUser) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'student' | 'staff'>('student');

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Set Persistence based on "Remember Me"
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);

      if (isRegistering) {
        // --- KAYIT OLMA İŞLEMİ ---
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // Özel Admin Kontrolü
        const isAdminEmail = email.toLowerCase() === 'ebaser@stu.thk.edu.tr';

        // Önce bu email için bekleyen bir davet var mı kontrol et (Sadece Staff için)
        let existingInvite = null;
        if (activeTab === 'staff' || isAdminEmail) {
          const staffQuery = query(collection(db, 'staff'), where('email', '==', email));
          const snapshot = await getDocs(staffQuery);
          if (!snapshot.empty) {
            existingInvite = snapshot.docs[0];
          }
        }

        let collectionName = 'users';
        let userData: any = {
          id: uid,
          fullName: fullName,
          email: email,
          department: activeTab === 'student' ? 'Öğrenci' : 'Genel Birim',
        };

        // Eğer Staff sekmesindeyse VEYA özel admin maili ise Staff koleksiyonuna ekle
        if (activeTab === 'staff' || isAdminEmail) {
          collectionName = 'staff';

          if (existingInvite) {
            // Davet varsa, davetteki yetkileri kullan ve durumu 'active' yap
            const inviteData = existingInvite.data();
            userData = {
              ...userData,
              role: inviteData.role,
              department: inviteData.department,
              status: 'active'
            };
            // Eski 'pending' davet kaydını sil (çünkü UID değişecek)
            await deleteDoc(existingInvite.ref);
          } else {
            // Davet yoksa manuel kayıt (Varsayılan değerler)
            userData = {
              ...userData,
              role: isAdminEmail ? 'admin' : 'staff',
              department: isAdminEmail ? 'Sistem Yöneticisi' : 'İdari Personel',
              status: 'active'
            };
          }
        }

        // Firestore'a kaydet (Gerçek UID ile)
        await setDoc(doc(db, collectionName, uid), userData);

        // Uygulamaya giriş yaptır
        onLogin({ ...userData, type: collectionName === 'staff' ? 'staff' : 'student' });

      } else {
        // --- GİRİŞ YAPMA İŞLEMİ ---
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // 1. Önce UID ile Firestore'dan çekmeyi dene (En güvenli yöntem)
        let userDoc = await getDoc(doc(db, "staff", uid));
        let type: 'staff' | 'student' = 'staff';

        if (!userDoc.exists()) {
          userDoc = await getDoc(doc(db, "users", uid));
          type = 'student';
        }

        if (userDoc.exists()) {
          onLogin({ ...userDoc.data(), id: uid, type } as CurrentUser);
        } else {
          // 2. UID ile bulunamazsa (Eski demo verileri için) Email ile ara
          let qSnapshot = await getDocs(query(collection(db, "staff"), where("email", "==", email)));
          if (!qSnapshot.empty) {
            onLogin({ ...qSnapshot.docs[0].data(), id: qSnapshot.docs[0].id, type: 'staff' } as CurrentUser);
            setLoading(false);
            return;
          }

          qSnapshot = await getDocs(query(collection(db, "users"), where("email", "==", email)));
          if (!qSnapshot.empty) {
            onLogin({ ...qSnapshot.docs[0].data(), id: qSnapshot.docs[0].id, type: 'student' } as CurrentUser);
            setLoading(false);
            return;
          }

          setError('Giriş başarılı ancak kullanıcı profili bulunamadı.');
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Bu e-posta adresi zaten kullanımda.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('E-posta veya şifre hatalı.');
      } else if (err.code === 'auth/weak-password') {
        setError('Şifre en az 6 karakter olmalıdır.');
      } else {
        setError('İşlem başarısız: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setError('');
  };

  // Demo hızlı doldurma (Test için bırakıldı)
  const demoFill = (fillEmail: string) => {
    setEmail(fillEmail);
    setPassword('ankara.06');
    setError('');
    setIsRegistering(false); // Demo giriş içindir
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Türk Hava Kurumu Üniversitesi</h1>
          <p className="text-gray-500">Kampüs Bakım Sistemi</p>
        </div>

        <div className="flex mb-6 border-b">
          <button
            className={`flex-1 pb-2 text-sm font-medium transition-colors ${activeTab === 'student' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
            onClick={() => { setActiveTab('student'); setError(''); }}
          >
            Öğrenci
          </button>
          <button
            className={`flex-1 pb-2 text-sm font-medium transition-colors ${activeTab === 'staff' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
            onClick={() => { setActiveTab('staff'); setError(''); }}
          >
            Personel
          </button>
        </div>

        <h2 className="text-lg font-bold text-gray-700 mb-4 text-center">
          {isRegistering ? `${activeTab === 'student' ? 'Öğrenci' : 'Personel'} Kaydı` : 'Giriş Yap'}
        </h2>

        <form onSubmit={handleAuthAction} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ad Soyad</label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-md pl-10 p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Adınız Soyadınız"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required={isRegistering}
                />
                <div className="absolute left-3 top-2.5 text-gray-400">
                  <User size={18} />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">E-Posta Adresi</label>
            <div className="relative">
              <input
                type="email"
                className="w-full border border-gray-300 rounded-md pl-10 p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder={activeTab === 'student' ? "ogrenci@std.thk.edu.tr" : "personel@thk.edu.tr"}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              <div className="absolute left-3 top-2.5 text-gray-400">
                {activeTab === 'student' ? <UserCircle size={18} /> : <Briefcase size={18} />}
              </div>
            </div>
            {isRegistering && activeTab === 'staff' && (
              <p className="text-xs text-gray-400 mt-1">* 'ebaser@stu.thk.edu.tr' adresi Yönetici yetkisine sahiptir.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Şifre</label>
            <input
              type="password"
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="******"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Remember Me Checkbox */}
          {!isRegistering && (
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Beni Hatırla
              </label>
            </div>
          )}

          {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded flex items-center gap-2"><AlertCircle size={16} />{error}</div>}

          <Button type="submit" className="w-full" variant={isRegistering ? "success" : "primary"} icon={loading ? undefined : (isRegistering ? <UserPlus size={18} /> : <LogIn size={18} />)} disabled={loading}>
            {loading ? 'İşlem Yapılıyor...' : (isRegistering ? 'Kayıt Ol' : 'Giriş Yap')}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button onClick={toggleMode} className="text-sm text-blue-600 hover:underline">
            {isRegistering ? 'Zaten hesabın var mı? Giriş Yap' : 'Hesabın yok mu? Kayıt Ol'}
          </button>
        </div>

        {!isRegistering && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center mb-3 tracking-widest uppercase">Hızlı Test Girişi (Şifre: ankara.06)</p>
            <div className="flex flex-wrap gap-2 justify-center max-h-32 overflow-y-auto custom-scrollbar p-1">
              {activeTab === 'student' ? (
                INITIAL_DATA.users.map(u => (
                  <button
                    key={u.id}
                    onClick={() => demoFill(u.email)}
                    className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 px-3 py-1.5 rounded transition-colors whitespace-nowrap"
                  >
                    {u.fullName}
                  </button>
                ))
              ) : (
                INITIAL_DATA.staff.map(s => {
                  let colorClass = "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200";
                  if (s.role === 'admin') colorClass = "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200";
                  if (s.role === 'technician') colorClass = "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200";

                  return (
                    <button
                      key={s.id}
                      onClick={() => demoFill(s.email)}
                      className={`text-xs border px-3 py-1.5 rounded transition-colors font-medium whitespace-nowrap ${colorClass}`}
                    >
                      {s.fullName} ({s.role === 'admin' ? 'Yönetici' : s.role === 'technician' ? 'Teknik' : 'Personel'})
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
