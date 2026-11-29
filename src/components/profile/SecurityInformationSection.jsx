export default function SecurityInformationSection({ t, user }) {
  return <section className="account-section security-section" aria-labelledby="login-information-title">
    <div className="account-section-heading"><div><span className="account-section-icon">▣</span><h2 id="login-information-title">{t('Sign-in information')}</h2></div></div>
    <dl className="personal-info-grid security-grid">
      <div><dt>{t('Password')}</dt><dd className="password-display"><span aria-label={t('Password hidden for security.')}>••••••••</span><span className="muted">{t('Password hidden for security.')}</span></dd></div>
      <div><dt>{t('Account ID')}</dt><dd>{user.id}</dd></div>
    </dl>
  </section>;
}
