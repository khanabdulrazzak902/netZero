// ===== SIDEBAR INIT =====
function initSidebar() {
  const sidebarHTML = `
  <!-- Hamburger -->
  <button id="sidebar-toggle" aria-label="Open menu">
    <span></span>
    <span></span>
    <span></span>
  </button>

  <!-- Overlay -->
  <div id="sidebar-overlay"></div>

  <!-- Sidebar -->
  <div id="sidebar">
    <div class="sidebar-logo" style="font-size: 1.5rem; font-weight: 700; color: #1A1A1A;">
      NetZero<span style="color: #6B6B6B;">Corp</span>
    </div>

    <nav class="sidebar-nav">
      <a href="home.html">🏠 Home</a>
      <a href="about.html">📖 About</a>
      <a href="solutions.html">💡 Solutions</a>
      <a href="calculator.html">🧮 Calculator</a>
      <a href="leaderboard.html">🏆 Leaderboard</a>
      ${(localStorage.getItem('netzero-session') || sessionStorage.getItem('netzero-session')) 
        ? `<a href="#" id="sidebar-logout">⏻ Logout</a>` 
        : `<a href="index.html">🔑 Login</a>
           <a href="register.html">📝 Register</a>`
      }
    </nav>

    <button id="sidebar-close">✕ Close</button>
  </div>
  `;

  document.body.insertAdjacentHTML("beforeend", sidebarHTML);

  // Inject Mega Menu Desktop Nav
  const desktopNavHTML = `
    <ul class="desktop-nav">
      <li class="nav-item"><a href="home.html" class="nav-link">Platform</a></li>
      <li class="nav-item has-mega-menu">
        <a href="solutions.html" class="nav-link">Solutions <span class="chevron">▼</span></a>
        <!-- Mega Menu Dropdown -->
        <style>
          .dropdown-container {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            padding: 30px;
            width: 720px;
            box-sizing: border-box;
          }

          /* LEFT ITEMS */
          .products-list {
            display: flex;
            flex-direction: column;
            gap: 18px;
          }

          .products-list .item {
            padding: 14px;
            border-radius: 10px;
            transition: 0.25s;
            cursor: pointer;
            display: flex;
            gap: 12px;
            align-items: center;
            text-decoration: none;
            color: inherit;
          }

          .products-list .item:hover {
            background: rgba(255,255,255,0.05);
          }

          .products-list .item h4 {
            font-size: 15px;
            margin-bottom: 4px;
            color: white;
          }

          .products-list .item p {
            font-size: 12px;
            color: rgba(255,255,255,0.6);
            margin: 0;
          }

          .products-list .icon {
            font-size: 18px;
            opacity: 0.8;
            transition: 0.2s;
          }

          .products-list .item:hover .icon {
            transform: scale(1.2);
            opacity: 1;
          }

          /* RIGHT PANEL */
          .organization-panel {
            display: flex;
            flex-direction: column;
            gap: 12px;
            padding: 20px;
            border-radius: 12px;
            background: rgba(255,255,255,0.03);
            border: 1px solid rgba(255,255,255,0.08);
            min-width: 260px;
          }

          .organization-panel h4 {
            font-size: 12px;
            letter-spacing: 1px;
            color: #888;
            margin-bottom: 10px;
            margin-top: 0;
          }

          .organization-panel a {
            display: block;
            font-size: 14px;
            color: white;
            text-decoration: none;
            line-height: 1.6;
            transition: 0.2s;
          }

          .organization-panel a:hover {
            color: #d4af37;
          }
        </style>
        <div class="mega-menu" style="padding: 0; width: max-content;">
          <div class="dropdown-container">

            <div class="products-list">
              <a href="home.html" class="item active">
                <div class="icon">📊</div>
                <div>
                  <h4>Platform Overview</h4>
                  <p>Explore the full platform experience</p>
                </div>
              </a>

              <a href="calculator.html" class="item">
                <div class="icon">🧮</div>
                <div>
                  <h4>Carbon Calculator</h4>
                  <p>Measure your emissions instantly</p>
                </div>
              </a>

              <a href="solutions.html" class="item">
                <div class="icon">🤖</div>
                <div>
                  <h4>Decarbonisation AI</h4>
                  <p>Reduce emissions intelligently</p>
                </div>
              </a>

              <a href="solutions.html" class="item">
                <div class="icon">📄</div>
                <div>
                  <h4>ESG Reporting</h4>
                  <p>File reports & disputes</p>
                </div>
              </a>
            </div>

            <div class="organization-panel">
              <h4>BY ORGANIZATION</h4>

              <a href="enterprise.html">Enterprise Platform</a>
              <a href="custom-solutions.html">Custom Solutions</a>
              <a href="public-sector.html">Public Sector</a>

              <div style="margin-top: auto; padding-top: 15px;">
                <a href="platform-experience.html" style="color: #d4af37; font-weight: 600;">
                  Explore Full Platform Experience &rarr;
                </a>
              </div>
            </div>

          </div>
        </div>
      </li>
      <li class="nav-item"><a href="about.html" class="nav-link">Insights</a></li>
      <li class="nav-item"><a href="register.html" class="nav-link">Register</a></li>
    </ul>
  `;

  const navbar = document.querySelector('.navbar');
  if (navbar && !document.querySelector('.desktop-nav')) {
    const logo = navbar.querySelector('.logo');
    if (logo) {
      logo.insertAdjacentHTML('afterend', desktopNavHTML);
    } else {
      navbar.insertAdjacentHTML('afterbegin', desktopNavHTML);
    }

    // Inject CTA button and wrap right side
    if (!document.querySelector('.navbar-right')) {
      const rightNav = document.createElement('div');
      rightNav.className = 'navbar-right';
      navbar.appendChild(rightNav);

      
      const isLoggedIn = localStorage.getItem('netzero-session') || sessionStorage.getItem('netzero-session');
      
      let ctaHTML = '';
      if (isLoggedIn) {
        ctaHTML = `
          <a href="#" class="logout-btn nav-logout-btn">⏻ Logout</a>
        `;
      } else {
        ctaHTML = `
          <a href="index.html" class="nav-link" style="font-size: 0.95rem;">Login</a>
          <a href="register.html" class="btn-premium nav-cta-btn">Get Started</a>
        `;
      }
      
      rightNav.insertAdjacentHTML('beforeend', ctaHTML);
      
      // Add logout event listener if needed
      const logoutBtnDesk = rightNav.querySelector('.nav-logout-btn');
      if (logoutBtnDesk) {
        logoutBtnDesk.addEventListener('click', (e) => {
          e.preventDefault();
          localStorage.removeItem('netzero-session');
          sessionStorage.removeItem('netzero-session');
          if (window.location.pathname.includes('home.html')) {
            window.location.reload();
          } else {
            window.location.href = 'home.html';
          }
        });
      }
    }
  }

  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const closeBtn = document.getElementById('sidebar-close');
  const logoutBtn = document.getElementById('sidebar-logout');

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    toggle.classList.add('active');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    toggle.classList.remove('active');
  }

  toggle.addEventListener('click', () => {
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
  });

  overlay.addEventListener('click', closeSidebar);
  closeBtn.addEventListener('click', closeSidebar);

  // ===== LOGOUT =====
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('netzero-session');
      sessionStorage.removeItem('netzero-session');
      if (window.location.pathname.includes('home.html')) {
        window.location.reload();
      } else {
        window.location.href = 'home.html';
      }
    });
  }

  // ===== ACTIVE LINK =====
  const links = document.querySelectorAll('.sidebar-nav a');
  const currentPath = window.location.pathname;

  links.forEach(link => {
    const href = link.getAttribute('href');
    if (
      href &&
      href !== '#' &&
      (currentPath.endsWith(href) ||
        (currentPath.endsWith('/') && href === 'home.html'))
    ) {
      link.classList.add('active');
    }
  });

}

// ===== INIT =====
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSidebar);
} else {
  initSidebar();
}