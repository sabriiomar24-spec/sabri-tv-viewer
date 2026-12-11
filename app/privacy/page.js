
export const metadata = {
  title: "Privacy Policy - SABRI TV",
  description: "سياسة الخصوصية الخاصة بتطبيق SABRI TV",
};

export default function PrivacyPage() {
  return (
    <main dir="rtl" style={{
      minHeight: "100vh",
      background: "#080d18",
      color: "#fff",
      padding: "25px 18px 50px",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        maxWidth: "800px",
        margin: "auto",
      }}>
        <a href="/" style={{
          color: "#19d6a2",
          textDecoration: "none",
          fontSize: "14px",
        }}>
          ← العودة إلى SABRI TV
        </a>

        <header style={{
          textAlign: "center",
          padding: "35px 10px",
          background: "linear-gradient(135deg, #123d3b, #14253b)",
          borderRadius: "20px",
          marginTop: "20px",
          border: "1px solid #ffffff15",
        }}>
          <div style={{
            fontSize: "35px",
            fontWeight: "bold",
          }}>
            SABRI <span style={{ color: "#19d6a2" }}>TV</span>
          </div>

          <h1 style={{ fontSize: "25px" }}>
            سياسة الخصوصية
          </h1>

          <p style={{ color: "#b8c5d3", fontSize: "13px" }}>
            آخر تحديث: 11 ديسمبر 2026
          </p>
        </header>

        <section style={sectionStyle}>
          <h2>1. مقدمة</h2>
          <p>
            مرحباً بك في SABRI TV. نحن نحترم خصوصية مستخدمينا
            ونسعى إلى توضيح كيفية تعامل التطبيق مع المعلومات
            والبيانات أثناء استخدام خدماته.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>2. المعلومات التي يتعامل معها التطبيق</h2>
          <p>
            يعرض SABRI TV معلومات القنوات التلفزيونية، مثل
            أسماء القنوات وشعاراتها وروابط البث، ويتم جلب
            هذه المعلومات من قاعدة بيانات مرتبطة بالتطبيق.
          </p>
          <p>
            في النسخة الحالية، لا يتطلب التطبيق إنشاء حساب
            شخصي لمشاهدة القنوات.
          </p>
          <p>
            لا يحتوي التطبيق حالياً على نموذج مخصص لإدخال
            المعلومات الشخصية للمستخدمين.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>3. المفضلة والتخزين المحلي</h2>
          <p>
            عند إضافة قناة إلى قائمة المفضلة، يتم حفظ
            اختيارك محلياً على جهازك باستخدام تقنية
            التخزين المحلي للمتصفح (Local Storage).
          </p>
          <p>
            تُستخدم هذه المعلومات لتذكر القنوات المفضلة
            عند العودة إلى التطبيق من الجهاز نفسه.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>4. روابط البث والتطبيقات الخارجية</h2>
          <p>
            عند اختيار قناة، قد يقوم SABRI TV بفتح تطبيق
            خارجي مثل SABRI Player لتشغيل رابط البث.
          </p>
          <p>
            قد تكون روابط القنوات ومحتويات البث مقدمة من
            مصادر خارجية. ولا يتحكم SABRI TV في ممارسات
            الخصوصية أو سياسات تلك المصادر أو التطبيقات.
          </p>
          <p>
            ننصح المستخدم بمراجعة سياسات الخصوصية الخاصة
            بالخدمات الخارجية التي يستخدمها.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>5. مشاركة التطبيق</h2>
          <p>
            تتيح خاصية Share App مشاركة رابط SABRI TV
            مع الآخرين. تتم المشاركة بناءً على اختيار
            المستخدم، ولا تتم تلقائياً.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>6. خدمات الاستضافة وقاعدة البيانات</h2>
          <p>
            يعتمد التطبيق على خدمات خارجية للاستضافة
            وقاعدة البيانات، وقد تتعامل هذه الخدمات مع
            بعض البيانات التقنية اللازمة لتشغيل الخدمة،
            وفقاً لسياساتها وشروطها الخاصة.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>7. حماية المعلومات</h2>
          <p>
            نسعى إلى استخدام الخدمات والإجراءات التقنية
            المناسبة للمساعدة في حماية التطبيق وبياناته.
            ومع ذلك، لا يمكن ضمان أمن نقل البيانات أو
            تخزينها بشكل مطلق.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>8. خصوصية الأطفال</h2>
          <p>
            التطبيق ليس موجهاً لجمع المعلومات الشخصية
            من الأطفال. إذا كنت تعتقد أن معلومات شخصية
            قد أُرسلت إلينا دون قصد، يرجى التواصل معنا.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>9. التعديلات على سياسة الخصوصية</h2>
          <p>
            قد نقوم بتحديث هذه السياسة من وقت لآخر
            لمواكبة التغييرات في التطبيق أو الخدمات
            المستخدمة. سيتم نشر أي تحديث في هذه الصفحة.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2>10. التواصل معنا</h2>
          <p>
            إذا كانت لديك أسئلة أو استفسارات حول سياسة
            الخصوصية، يمكنك التواصل معنا عبر البريد
            الإلكتروني:
          </p>
          <a
            href="mailto:sabriiomar24@gmail.com"
            style={{
              color: "#19d6a2",
              textDecoration: "none",
              direction: "ltr",
              display: "inline-block",
            }}
          >
            sabriiomar24@gmail.com
          </a>
        </section>

        <footer style={{
          textAlign: "center",
          borderTop: "1px solid #ffffff18",
          paddingTop: "22px",
          marginTop: "30px",
          color: "#8291a5",
          fontSize: "12px",
        }}>
          SABRI TV © 2026
          <p>جميع الحقوق محفوظة</p>
        </footer>
      </div>
    </main>
  );
}

const sectionStyle = {
  background: "#111d2d",
  border: "1px solid #ffffff12",
  borderRadius: "15px",
  padding: "20px",
  marginTop: "16px",
  lineHeight: "1.9",
  color: "#c5d0dd",
};

