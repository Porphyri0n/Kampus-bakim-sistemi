🏫 Kampüs Bakım ve Arıza Takip Sistemi

Kampüs Bakım Sistemi, üniversite yerleşkesi içerisindeki teknik arızaların, bakım taleplerinin ve onarım süreçlerinin dijital ortamda, hızlı ve etkili bir şekilde yönetilmesini sağlayan kapsamlı bir web uygulamasıdır.

🔗 Repository: https://github.com/Porphyri0n/Kampus-bakim-sistemi

📋 İçindekiler

Proje Hakkında

Özellikler

Teknolojiler

Kurulum ve Çalıştırma

Kullanım Senaryoları

Geliştirici Ekibi

Lisans

🚀 Proje Hakkında

Bu proje, kampüs içerisindeki (fakülteler, yemekhane, kütüphane vb.) donanım, elektrik, tesisat gibi kategorilerdeki sorunların raporlanması ve bu raporların ilgili teknik personele atanarak takibinin yapılması amacıyla geliştirilmiştir. Modern web teknolojileri kullanılarak, kullanıcı dostu ve mobil uyumlu bir arayüz sunar.

Öğrenciler ve personeller anlık bildirim yapabilirken, yöneticiler ve teknisyenler süreci şeffaf bir şekilde yönetebilir.

✨ Özellikler

👥 Rol Bazlı Yetkilendirme

Yönetici (Admin): Tam yetkili sistem yönetimi.

Teknisyen: Arıza giderme ve iş takibi.

Personel: İdari işlemler ve bildirim oluşturma.

Öğrenci: Arıza bildirimi ve takip.

🔔 Anlık Bildirim ve Takip

Konum ve fotoğraf destekli hızlı arıza kaydı oluşturma.

Bildirimlerin durumunu (Sırada, İşlemde, Tamamlandı) canlı takip etme.

📊 Yönetici Paneli

Detaylı istatistikler ve grafiksel raporlar.

Personel, kullanıcı, lokasyon ve kategori yönetimi.

Sistem genel ayarları ve bakım modu.

📱 Duyarlı Tasarım (Responsive)

Mobil ve masaüstü cihazlarla tam uyumlu modern arayüz.

🛠 Teknolojiler

Bu proje en güncel web teknolojileri kullanılarak geliştirilmiştir:

Alan

Teknoloji

Frontend



Build Tool



Backend & DB

(Firestore, Auth, Hosting)

Stil & UI



Grafikler



⚙️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:

Ön Hazırlık: Bilgisayarınızda Node.js yüklü olmalıdır.

Projeyi Klonlayın:

git clone [https://github.com/Porphyri0n/Kampus-bakim-sistemi.git](https://github.com/Porphyri0n/Kampus-bakim-sistemi.git)
cd Kampus-bakim-sistemi


Bağımlılıkları Yükleyin:

npm install


Firebase Yapılandırması:
Projenin çalışabilmesi için Firebase yapılandırmasına ihtiyacı vardır. src/firebase.ts dosyasındaki ayarların kendi Firebase projenize bağlı olduğundan emin olun veya .env dosyanızı yapılandırın.

Uygulamayı Başlatın:

npm run dev


Uygulama genellikle http://localhost:3000 adresinde çalışacaktır.

📱 Kullanım Senaryoları

Yönetici Girişi: Sisteme tam erişim sağlar. Arıza havuzunu yönetir, teknisyen ataması yapar ve sistemin genel ayarlarını değiştirir.

Teknisyen Girişi: "Yapılacaklar" listesindeki görevleri üstlenir, arıza ile ilgili notlar ekler ve görevi tamamlar.

Öğrenci/Personel Girişi: Yeni bir arıza kaydı oluşturur, geçmiş bildirimlerinin durumunu takip eder.

💡 İpucu: Geliştirme aşamasında hızlı test için giriş ekranındaki hazır kullanıcı butonları kullanılabilir (Varsayılan Şifre: ankara.06).

👥 Geliştirici Ekibi

Bu proje aşağıdaki ekip tarafından geliştirilmiştir:

👨‍💻 Erdoğan Başer

👨‍💻 Talha Yiğit

👨‍💻 Emir Koray Çoban

👨‍💻 Kemal Metehan Özpeker
