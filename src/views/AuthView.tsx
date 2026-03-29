import styles from "../App.module.css";
import type { AuthMode } from "../types/app";

type AuthViewProps = {
  authMode: AuthMode;
  authError: string;
  authHint: string;
  authBusy: boolean;
  name: string;
  authEmail: string;
  authPassword: string;
  onBack: () => void;
  onModeChange: (mode: AuthMode) => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function AuthView({
  authMode,
  authError,
  authHint,
  authBusy,
  name,
  authEmail,
  authPassword,
  onBack,
  onModeChange,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AuthViewProps) {
  return (
    <section className={styles.authView}>
      <div className={styles.bgGlow} />
      <div className={styles.authShell}>
        <div className={styles.authFormPanel}>
          <div className={styles.authPanelHeader}>
            <div className={styles.brandRow}>
              <span className={styles.brandDot} />
              <span className={styles.brandWordmark}>Atoms Demo</span>
            </div>
            <button className={styles.ghostButton} onClick={onBack} type="button">
              返回主页
            </button>
          </div>

          <div className={styles.authIntro}>
            <p className={styles.kicker}>Account Access</p>
            <h2 className={styles.authTitle}>登录你的工作台账号。</h2>
            <p className={styles.authBody}>邮箱注册和密码登录已经接入 Supabase。注册成功后会先回到主页，再由你决定创建哪个项目。</p>
          </div>

          <div className={styles.authTabs}>
            <button
              className={authMode === "login" ? styles.authTabActive : styles.authTab}
              onClick={() => onModeChange("login")}
              type="button"
            >
              登录
            </button>
            <button
              className={authMode === "register" ? styles.authTabActive : styles.authTab}
              onClick={() => onModeChange("register")}
              type="button"
            >
              注册
            </button>
          </div>

          <div className={styles.authFieldStack}>
            <label className={styles.inputLabel} htmlFor="authName">
              称呼
            </label>
            <input id="authName" className={styles.nameInput} onChange={(event) => onNameChange(event.target.value)} placeholder="例如 Bryan" value={name} />

            <label className={styles.inputLabel} htmlFor="authEmail">
              邮箱
            </label>
            <input
              id="authEmail"
              className={styles.nameInput}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="name@example.com"
              type="email"
              value={authEmail}
            />

            <label className={styles.inputLabel} htmlFor="authPassword">
              密码
            </label>
            <input
              id="authPassword"
              className={styles.nameInput}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder="最少 6 位"
              type="password"
              value={authPassword}
            />
          </div>

          {authError ? <div className={styles.authError}>{authError}</div> : null}
          {authHint ? <div className={styles.authHint}>{authHint}</div> : null}

          <div className={styles.authActions}>
            <button className={styles.authSubmitButton} disabled={authBusy} onClick={onSubmit} type="button">
              {authBusy ? "处理中..." : authMode === "login" ? "登录" : "创建账号"}
            </button>
          </div>
        </div>

        <div className={styles.authShowcase}>
          <div className={styles.authShowcaseFrame}>
            <span className={styles.showcaseTag}>workflow</span>
            <h3>把账号、项目和后续生成链路挂到同一个工作台里。</h3>
            <p>这一步先打通用户体系和项目创建。下一步会继续把项目详情、网页结果和多轮修改完整持久化。</p>
            <div className={styles.showcaseGrid}>
              <div>
                <span>01</span>
                <strong>邮箱登录</strong>
                <p>前端直接走 Supabase Auth，不再自己维护密码表。</p>
              </div>
              <div>
                <span>02</span>
                <strong>项目隔离</strong>
                <p>每个账号读取和创建的项目都天然隔离，避免串数据。</p>
              </div>
              <div>
                <span>03</span>
                <strong>继续扩展</strong>
                <p>项目表已打通，后续可以继续挂版本、配置和生成结果。</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
