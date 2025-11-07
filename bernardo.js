const CONFIG = {
    STORAGE_KEYS: {
        THEME: 'portfolio-theme',
        LANGUAGE: 'portfolio-language'
    },
    DEFAULTS: {
        THEME: 'light',
        LANGUAGE: 'pt'
    }
};

const elements = {
    themeToggle: document.getElementById('theme-toggle'),
    langToggle: document.getElementById('lang-toggle'),
    mobileMenuBtn: document.querySelector('.mobile-menu-btn'),
    navMenu: document.querySelector('.nav-menu'),
    body: document.body,
    skillsSection: document.querySelector('#habilidades'),
    contactForm: document.querySelector('.contact-form')
};

class ThemeManager {
    constructor() {
        this.currentTheme = this.loadTheme();
        this.init();
    }
    
    init() {
        this.applyTheme(this.currentTheme);
        this.bindEvents();
    }
    
    bindEvents() {
        elements.themeToggle?.addEventListener('click', () => this.toggleTheme());
    }
    
    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }
    
    setTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme(theme);
        this.saveTheme(theme);
    }
    
    applyTheme(theme) {
        elements.body.setAttribute('data-theme', theme);
        const themeIcon = elements.themeToggle?.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }
    
    loadTheme() {
        return localStorage.getItem(CONFIG.STORAGE_KEYS.THEME) || CONFIG.DEFAULTS.THEME;
    }
    
    saveTheme(theme) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.THEME, theme);
    }
}

class LanguageManager {
    constructor() {
        this.currentLang = this.loadLanguage();
        this.init();
    }
    
    init() {
        this.applyLanguage(this.currentLang);
        this.bindEvents();
    }
    
    bindEvents() {
        elements.langToggle?.addEventListener('click', () => this.toggleLanguage());
    }
    
    toggleLanguage() {
        const newLang = this.currentLang === 'pt' ? 'en' : 'pt';
        this.setLanguage(newLang);
    }
    
    setLanguage(lang) {
        this.currentLang = lang;
        this.applyLanguage(lang);
        this.saveLanguage(lang);
    }
    
    applyLanguage(lang) {
        const langText = elements.langToggle?.querySelector('.lang-text');
        if (langText) {
            langText.textContent = lang === 'pt' ? 'EN' : 'PT';
        }
        
        const translatableElements = document.querySelectorAll('[data-pt][data-en]');
        translatableElements.forEach(element => {
            const text = lang === 'pt' ? element.getAttribute('data-pt') : element.getAttribute('data-en');
            if (text) {
                element.textContent = text;
            }
        });
        
        document.documentElement.lang = lang;
        
        elements.langToggle?.classList.toggle('active', lang === 'en');
    }
    
    loadLanguage() {
        return localStorage.getItem(CONFIG.STORAGE_KEYS.LANGUAGE) || CONFIG.DEFAULTS.LANGUAGE;
    }
    
    saveLanguage(lang) {
        localStorage.setItem(CONFIG.STORAGE_KEYS.LANGUAGE, lang);
    }
}
class NavigationManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.bindSmoothScrolling();
        this.bindMobileMenu();
        this.bindActiveSection();
    }
    
    bindSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href');
                const target = document.querySelector(targetId);
                
                if (target) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    this.closeMobileMenu();
                }
            });
        });
    }
    
    bindMobileMenu() {
        elements.mobileMenuBtn?.addEventListener('click', () => {
            this.toggleMobileMenu();
        });
        
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-container')) {
                this.closeMobileMenu();
            }
        });
    }
    
    toggleMobileMenu() {
        elements.navMenu?.classList.toggle('active');
        elements.mobileMenuBtn?.classList.toggle('active');
    }
    
    closeMobileMenu() {
        elements.navMenu?.classList.remove('active');
        elements.mobileMenuBtn?.classList.remove('active');
    }
    
    bindActiveSection() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const activeLink = document.querySelector(`.nav-menu a[href="#${entry.target.id}"]`);
                    
                    navLinks.forEach(link => link.classList.remove('active'));
                    activeLink?.classList.add('active');
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-100px 0px -100px 0px'
        });
        
        sections.forEach(section => observer.observe(section));
    }
}

class FormManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.bindContactForm();
    }
    
    bindContactForm() {
        elements.contactForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmission(e.target);
        });
    }
    
    async handleFormSubmission(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            submitBtn.textContent = languageManager.currentLang === 'pt' ? 'Enviando...' : 'Sending...';
            submitBtn.disabled = true;
            form.classList.add('loading');

            await this.simulateFormSubmission();
            
            this.showSuccessMessage();
            form.reset();
            
        } catch (error) {
            this.showErrorMessage();
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            form.classList.remove('loading');
        }
    }
    
    simulateFormSubmission() {
        return new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    showSuccessMessage() {
        const message = languageManager.currentLang === 'pt' 
            ? 'Mensagem enviada com sucesso! Entrarei em contato em breve.' 
            : 'Message sent successfully! I will get back to you soon.';
        
        this.showNotification(message, 'success');
    }
    
    showErrorMessage() {
        const message = languageManager.currentLang === 'pt' 
            ? 'Erro ao enviar mensagem. Tente novamente.' 
            : 'Error sending message. Please try again.';
        
        this.showNotification(message, 'error');
    }
    
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

class AnimationManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.bindScrollAnimations();
        this.bindSkillBars();
    }
    
    bindScrollAnimations() {
        const animatedElements = document.querySelectorAll('.project-card, .skill-item, .tech-item, .highlight-item');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-up');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        animatedElements.forEach(element => {
            observer.observe(element);
        });
    }
    
    bindSkillBars() {
        const skillsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const skillBars = entry.target.querySelectorAll('.skill-progress');
                    skillBars.forEach(bar => {
                        const width = bar.getAttribute('data-width');
                        if (width) {
                            bar.style.width = width + '%';
                        }
                    });
                }
            });
        }, {
            threshold: 0.3
        });
        
        if (elements.skillsSection) {
            skillsObserver.observe(elements.skillsSection);
        }
    }
}

class Utils {
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

class App {
    constructor() {
        this.init();
    }
    
    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    }
    
    start() {
        window.themeManager = new ThemeManager();
        window.languageManager = new LanguageManager();
        window.navigationManager = new NavigationManager();
        window.formManager = new FormManager();
        window.animationManager = new AnimationManager();
        
        this.bindGlobalEvents();
        
        console.log('🚀 Portfólio inicializado com sucesso!');
    }
    
    bindGlobalEvents() {
        window.addEventListener('scroll', Utils.throttle(() => {
            const scrollTop = window.pageYOffset;
            document.body.style.setProperty('--scroll-y', scrollTop + 'px');
        }, 10));
        
        document.body.classList.add('loaded');
    }
}
new App();