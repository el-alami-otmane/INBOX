(function() {
    'use strict';

    // ============================================================
    // CONSTANTS & UTILITIES
    // ============================================================
    const API_BASE = 'http://localhost:5000/api';

    function getToken() {
        return localStorage.getItem('cacs_admin_token');
    }

    function setToken(token) {
        localStorage.setItem('cacs_admin_token', token);
    }

    function removeToken() {
        localStorage.removeItem('cacs_admin_token');
    }

    function getHeaders() {
        const token = getToken();
        return {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': 'Bearer ' + token } : {})
        };
    }

    function showToast(msg, type) {
        var t = document.getElementById('toast');
        if (!t) return;
        t.textContent = msg;
        t.className = 'toast ' + (type || 'info') + ' show';
        clearTimeout(t._hide);
        t._hide = setTimeout(function() { t.classList.remove('show'); }, 3500);
    }

    function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('📋 Copié !', 'success');
    }

    function truncateWords(text, wordLimit) {
        wordLimit = wordLimit || 8;
        if (!text) return '';
        var words = text.split(/\s+/);
        if (words.length <= wordLimit) return text;
        return words.slice(0, wordLimit).join(' ') + '...';
    }

    // ============================================================
    // PAGE DETECTION
    // ============================================================
    var isDashboard = document.getElementById('adminMain') !== null;
    var isLoginPage = document.getElementById('adminLoginForm') !== null;
    var isPublicPage = !isDashboard && !isLoginPage;

    // ============================================================
    // PUBLIC SITE LOGIC (index.html)
    // ============================================================
    if (isPublicPage) {

        // ---- Navigation ----
        var pages = {
            home: document.getElementById('page-home'),
            contact: document.getElementById('page-contact'),
            membership: document.getElementById('page-membership'),
        };
        var currentPage = 'home';

        function navigate(pageId) {
            if (pageId === currentPage) return;
            var from = pages[currentPage];
            var to = pages[pageId] || pages['home'];
            if (!to) return;
            if (from) { from.classList.remove('active');
                from.classList.add('exit-left'); }
            to.classList.add('active');
            to.classList.remove('exit-left', 'exit-right');
            document.querySelectorAll('.nav-links a[data-page]').forEach(function(a) {
                a.classList.toggle('active', a.dataset.page === pageId);
            });
            currentPage = pageId;
            var navLinksEl = document.getElementById('navLinks');
            if (navLinksEl) navLinksEl.classList.remove('open');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(function() { if (from) from.classList.remove('exit-left', 'exit-right'); }, 400);
        }

        document.querySelectorAll('a[data-page]').forEach(function(link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                var page = this.dataset.page;
                if (page) navigate(page);
            });
        });

        var hamburger = document.getElementById('hamburger');
        var navLinksEl = document.getElementById('navLinks');
        if (hamburger) {
            hamburger.addEventListener('click', function(e) {
                e.stopPropagation();
                navLinksEl.classList.toggle('open');
            });
        }
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 720 && navLinksEl && !navLinksEl.contains(e.target) && !hamburger.contains(e
                    .target)) {
                navLinksEl.classList.remove('open');
            }
        });

        // ---- Counter Animation ----
        var counterEls = document.querySelectorAll('.num[data-count]');
        if ('IntersectionObserver' in window) {
            var counterObs = new IntersectionObserver(function(entries) {
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].isIntersecting) {
                        var el = entries[i].target;
                        var target = parseInt(el.dataset.count);
                        var current = 0;
                        var step = Math.max(1, Math.floor(target / 40));
                        var interval = setInterval(function() {
                            current += step;
                            if (current >= target) { current = target;
                                clearInterval(interval); }
                            el.textContent = current;
                        }, 30);
                        counterObs.unobserve(el);
                    }
                }
            }, { threshold: 0.3 });
            for (var i = 0; i < counterEls.length; i++) { counterObs.observe(counterEls[i]); }
        }

        // ---- Load Site Settings for Contact Page ----
        async function loadSiteSettingsForPublic() {
            try {
                var resp = await fetch(API_BASE + '/settings');
                if (!resp.ok) throw new Error('Erreur chargement settings');
                var settings = await resp.json();

                // Contact page
                var contactAddress = document.getElementById('contactAddress');
                var contactEmail = document.getElementById('contactEmailDisplay');
                var contactPhone = document.getElementById('contactPhoneDisplay');
                var contactLinkedin = document.getElementById('contactLinkedin');
                var contactTwitter = document.getElementById('contactTwitter');
                var contactYoutube = document.getElementById('contactYoutube');
                var footerEmail = document.getElementById('footerEmail');
                var footerPhone = document.getElementById('footerPhone');

                if (contactAddress) contactAddress.textContent = settings.siteAddress || 'Abidjan, Côte d\'Ivoire';
                if (contactEmail) contactEmail.textContent = settings.siteEmail || 'contact@cacs-africa.org';
                if (contactPhone) contactPhone.textContent = settings.sitePhone || '+212 6xx-xxxxxx';
                if (footerEmail) footerEmail.textContent = settings.siteEmail || 'contact@cacs-africa.org';
                if (footerPhone) footerPhone.textContent = settings.sitePhone || '+212 6xx-xxxxxx';

                if (contactLinkedin) contactLinkedin.href = settings.socialLinkedin ||
                    'https://linkedin.com/company/cacs-africa';
                if (contactTwitter) contactTwitter.href = settings.socialTwitter ||
                    'https://twitter.com/cacs_africa';
                if (contactYoutube) contactYoutube.href = settings.socialYoutube ||
                    'https://youtube.com/c/cacs-africa';

                var footerLinkedin = document.getElementById('footerLinkedin');
                var footerTwitter = document.getElementById('footerTwitter');
                var footerYoutube = document.getElementById('footerYoutube');
                if (footerLinkedin) footerLinkedin.href = settings.socialLinkedin ||
                    'https://linkedin.com/company/cacs-africa';
                if (footerTwitter) footerTwitter.href = settings.socialTwitter ||
                    'https://twitter.com/cacs_africa';
                if (footerYoutube) footerYoutube.href = settings.socialYoutube ||
                    'https://youtube.com/c/cacs-africa';

                var brandName = document.getElementById('brandName');
                var brandTagline = document.getElementById('brandTagline');
                var brandIcon = document.getElementById('brandIcon');
                if (brandName) {
                    var parts = (settings.siteName || 'CACS Africa').split(' ');
                    if (parts.length >= 2) {
                        brandName.innerHTML = parts[0] + ' <span>' + parts.slice(1).join(' ') + '</span>';
                    } else {
                        brandName.innerHTML = settings.siteName + ' <span>Africa</span>';
                    }
                }
                if (brandTagline) brandTagline.textContent = settings.siteTagline ||
                    'Chambre Africaine du Commerce';
                if (brandIcon) brandIcon.textContent = (settings.siteName || 'C').charAt(0).toUpperCase();

            } catch (err) {
                console.warn('Could not load settings for public site:', err);
            }
        }

        // ---- Contact Form ----
        document.getElementById('contactForm')?.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('contactName').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const phone = document.getElementById('contactPhone').value.trim();
            const subject = document.getElementById('contactSubject').value.trim();
            const message = document.getElementById('contactMessage').value.trim();

            if (!name || !email || !message) {
                showToast('Tous les champs obligatoires.', 'error');
                return;
            }

            try {
                const resp = await fetch(API_BASE + '/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, phone, subject, message, type: 'contact' })
                });
                if (!resp.ok) throw new Error('Erreur serveur');
                document.getElementById('contactSuccess').classList.add('show');
                this.reset();
                showToast('✅ Message envoyé !', 'success');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        // ---- Membership Form ----
        document.getElementById('membershipForm')?.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('memName').value.trim() + ' ' + document.getElementById('memFirstName')
                .value.trim();
            const email = document.getElementById('memEmail').value.trim();
            const phone = document.getElementById('memPhone').value.trim();
            const country = document.getElementById('memCountry').value.trim();
            const company = document.getElementById('memCompany').value.trim();
            const position = document.getElementById('memPosition').value.trim();
            const sector = document.getElementById('memSector').value.trim();
            const website = document.getElementById('memWebsite').value.trim();
            const message = document.getElementById('memMessage').value.trim();
            const terms = document.getElementById('memTerms').checked;

            if (!name || !email || !message || !terms) {
                showToast('Veuillez remplir tous les champs obligatoires.', 'error');
                return;
            }

            try {
                const resp = await fetch(API_BASE + '/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name,
                        email,
                        phone,
                        country,
                        company,
                        position,
                        sector,
                        website,
                        message,
                        type: 'membership',
                        subject: 'Demande d\'adhésion'
                    })
                });
                if (!resp.ok) throw new Error('Erreur serveur');
                document.getElementById('memSuccess').classList.add('show');
                this.reset();
                showToast('✅ Demande soumise !', 'success');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        // ---- Chatbot ----
        var chatToggle = document.getElementById('chatToggle');
        var chatPanel = document.getElementById('chatPanel');
        var chatClose = document.getElementById('chatClose');
        var chatMessages = document.getElementById('chatMessages');
        var chatInput = document.getElementById('chatInput');
        var chatSend = document.getElementById('chatSend');
        var chatClear = document.getElementById('chatClear');
        var chatBadge = document.getElementById('chatBadge');
        var suggestions = document.querySelectorAll('#chatSuggestions button');
        var chatOpen = false;
        var isProcessing = false;
        var conversation = [];

        function loadConversation() {
            var saved = localStorage.getItem('cacs_chat_history');
            if (saved) {
                try {
                    conversation = JSON.parse(saved);
                    if (conversation.length > 0) {
                        renderChatMessages();
                        if (chatBadge) chatBadge.style.display = 'none';
                    }
                } catch (e) { conversation = []; }
            }
        }

        function saveConversation() {
            localStorage.setItem('cacs_chat_history', JSON.stringify(conversation));
            if (chatBadge) {
                chatBadge.style.display = conversation.length > 0 ? 'flex' : 'none';
                if (conversation.length > 0) chatBadge.textContent = conversation.length;
            }
        }

        function renderChatMessages() {
            if (!chatMessages) return;
            chatMessages.innerHTML = '';
            for (var i = 0; i < conversation.length; i++) {
                var div = document.createElement('div');
                div.className = 'message ' + conversation[i].role;
                div.textContent = conversation[i].content;
                chatMessages.appendChild(div);
            }
            scrollChatToBottom();
        }

        function scrollChatToBottom() {
            if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function addChatMessage(role, content) {
            conversation.push({ role: role, content: content });
            renderChatMessages();
            saveConversation();
        }

        function showTyping() {
            if (!chatMessages) return;
            var div = document.createElement('div');
            div.className = 'message typing';
            div.id = 'typingIndicator';
            div.innerHTML =
                '<span>Réflexion</span><span class="dot"></span><span class="dot"></span><span class="dot"></span>';
            chatMessages.appendChild(div);
            scrollChatToBottom();
        }

        function hideTyping() {
            var el = document.getElementById('typingIndicator');
            if (el) el.remove();
        }

        if (chatToggle) {
            chatToggle.addEventListener('click', function() {
                chatOpen = !chatOpen;
                chatPanel.classList.toggle('open', chatOpen);
                if (chatOpen && chatInput) {
                    chatInput.focus();
                    if (conversation.length === 0) {
                        addChatMessage('bot', 'Bonjour ! Je suis AgentIA. Posez-moi une question.');
                    }
                }
            });
        }
        if (chatClose) {
            chatClose.addEventListener('click', function() {
                chatOpen = false;
                chatPanel.classList.remove('open');
            });
        }
        if (chatClear) {
            chatClear.addEventListener('click', function() {
                if (confirm('Effacer la conversation ?')) {
                    conversation = [];
                    saveConversation();
                    if (chatMessages) chatMessages.innerHTML = '';
                    addChatMessage('bot', 'Bonjour ! Je suis AgentIA.');
                }
            });
        }

        async function sendMessage() {
            if (isProcessing) return;
            var text = chatInput.value.trim();
            if (!text) return;
            chatInput.value = '';
            addChatMessage('user', text);
            isProcessing = true;
            chatSend.disabled = true;
            showTyping();
            try {
                const resp = await fetch(API_BASE + '/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: text })
                });
                if (!resp.ok) {
                    const err = await resp.json();
                    throw new Error(err.error || 'Erreur serveur');
                }
                const data = await resp.json();
                hideTyping();

                let reply = data.reply || 'Aucune réponse.';
                // If the reply indicates "not found", show custom message
                if (reply.includes("not found") || reply.includes("no information") || reply.includes("don't have") || reply.toLowerCase().includes("désolé") || reply.length < 10) {
                    reply = "Je n'ai pas cette information dans ma base de données. Posez-moi une question sur nos services ou l'adhésion.";
                }
                addChatMessage('bot', reply);
            } catch (err) {
                hideTyping();
                addChatMessage('bot', 'Désolé, une erreur est survenue: ' + err.message);
            } finally {
                isProcessing = false;
                chatSend.disabled = false;
            }
        }

        if (chatSend) chatSend.addEventListener('click', sendMessage);
        if (chatInput) {
            chatInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') sendMessage();
            });
        }
        suggestions.forEach(function(btn) {
            btn.addEventListener('click', function() {
                chatInput.value = this.dataset.question;
                sendMessage();
            });
        });

        document.getElementById('heroChatBtn')?.addEventListener('click', function() {
            chatOpen = true;
            chatPanel.classList.add('open');
            if (conversation.length === 0) {
                addChatMessage('bot', 'Bonjour ! Je suis AgentIA. Posez-moi une question.');
            }
            chatInput.focus();
        });

        loadConversation();
        if (conversation.length === 0) {
            addChatMessage('bot', 'Bonjour ! Je suis AgentIA. Posez-moi une question.');
        }

        // ---- Footer Newsletter ----
        document.getElementById('footerNewsletter')?.addEventListener('submit', function(e) {
            e.preventDefault();
            var input = this.querySelector('input');
            if (input && input.value.trim()) {
                showToast('✅ Inscription réussie !', 'success');
                input.value = '';
            } else {
                showToast('Veuillez entrer votre email.', 'error');
            }
        });

        // ---- Load Settings ----
        loadSiteSettingsForPublic();

        console.log('🚀 CACS Africa · Agent IA — Site public en ligne');
    }

    // ============================================================
    // LOGIN PAGE LOGIC
    // ============================================================
    if (isLoginPage) {
        if (getToken()) {
            window.location.href = 'dashboard.html';
        }

        var loginForm = document.getElementById('adminLoginForm');
        var errorEl = document.getElementById('adminError');

        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            var username = document.getElementById('adminUser').value.trim();
            var password = document.getElementById('adminPass').value.trim();

            if (!username || !password) {
                errorEl.textContent = 'Veuillez remplir tous les champs.';
                errorEl.classList.add('show');
                return;
            }

            try {
                const resp = await fetch(API_BASE + '/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await resp.json();

                if (!resp.ok) {
                    errorEl.textContent = data.error || 'Identifiants incorrects.';
                    errorEl.classList.add('show');
                    showToast('❌ Échec de connexion', 'error');
                    return;
                }

                setToken(data.token);
                errorEl.classList.remove('show');
                showToast('✅ Connexion réussie', 'success');

                setTimeout(function() {
                    window.location.href = 'dashboard.html';
                }, 600);

            } catch (err) {
                errorEl.textContent = 'Erreur de réseau. Veuillez réessayer.';
                errorEl.classList.add('show');
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        console.log('🔐 CACS Africa · Login');
    }

    // ============================================================
    // DASHBOARD LOGIC
    // ============================================================
    if (isDashboard) {

        // ---- Auth Check ----
        if (!getToken()) {
            window.location.href = 'login.html';
            return;
        }

        // ---- CONFIRMATION MODAL ----
        var confirmModal = document.getElementById('confirmModal');
        var confirmTitle = document.getElementById('confirmTitle');
        var confirmMessage = document.getElementById('confirmMessage');
        var confirmIcon = document.getElementById('confirmIcon');
        var confirmOk = document.getElementById('confirmOk');
        var confirmCancel = document.getElementById('confirmCancel');
        var confirmClose = document.getElementById('confirmClose');
        var confirmResolve = null;

        function openConfirm(title, message, iconClass, danger) {
            return new Promise(function(resolve) {
                confirmTitle.innerHTML = title || '<i class="fas fa-exclamation-triangle"></i> Confirmation';
                confirmMessage.textContent = message || 'Êtes-vous sûr ?';
                confirmIcon.className = 'icon' + (danger ? ' danger' : '');
                confirmIcon.innerHTML = iconClass ? '<i class="' + iconClass + '"></i>' :
                    '<i class="fas fa-question-circle"></i>';
                confirmModal.classList.add('open');
                confirmResolve = resolve;
            });
        }

        function closeConfirm() {
            confirmModal.classList.remove('open');
            if (confirmResolve) {
                confirmResolve(false);
                confirmResolve = null;
            }
        }

        confirmOk.addEventListener('click', function() {
            confirmModal.classList.remove('open');
            if (confirmResolve) {
                confirmResolve(true);
                confirmResolve = null;
            }
        });
        confirmCancel.addEventListener('click', closeConfirm);
        confirmClose.addEventListener('click', closeConfirm);
        confirmModal.addEventListener('click', function(e) {
            if (e.target === this) closeConfirm();
        });

        // ---- API CALLS ----
        async function fetchContacts(filters) {
            var params = new URLSearchParams();
            if (filters && filters.status) params.append('status', filters.status);
            if (filters && filters.search) params.append('search', filters.search);
            var url = API_BASE + '/contacts?' + params.toString();
            var resp = await fetch(url, { headers: getHeaders() });
            if (!resp.ok) throw new Error('Erreur chargement contacts');
            return resp.json();
        }

        async function updateContact(id, data) {
            var resp = await fetch(API_BASE + '/contacts/' + id, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            if (!resp.ok) throw new Error('Erreur mise à jour');
            return resp.json();
        }

        async function deleteContact(id) {
            var resp = await fetch(API_BASE + '/contacts/' + id, {
                method: 'DELETE',
                headers: getHeaders()
            });
            if (!resp.ok) throw new Error('Erreur suppression');
            return resp.json();
        }

        async function generateAIReply(id) {
            var resp = await fetch(API_BASE + '/contacts/' + id + '/generate-ai', {
                method: 'POST',
                headers: getHeaders()
            });
            if (!resp.ok) throw new Error('Erreur génération IA');
            return resp.json();
        }

        async function fetchSettings() {
            var resp = await fetch(API_BASE + '/settings', { headers: getHeaders() });
            if (!resp.ok) throw new Error('Erreur chargement settings');
            return resp.json();
        }

        async function updateSettings(data) {
            var resp = await fetch(API_BASE + '/settings', {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            if (!resp.ok) throw new Error('Erreur mise à jour settings');
            return resp.json();
        }

        function getReplyBadge(reply) {
            if (!reply || reply.status === 'none' || !reply.content) {
                return '<span class="reply-badge none">⏳</span>';
            }
            var map = {
                'ai-generated': { label: '🤖 IA', cls: 'ai-generated' },
                'outlook-sent': { label: '📤 Envoyé', cls: 'outlook-sent' },
                'manual': { label: '✏️ Manuel', cls: 'manual' },
                'auto': { label: '⚡ Auto', cls: 'auto' },
                'prepared': { label: '📝 Prép.', cls: 'prepared' },
                'sent': { label: '✅ Envoyé', cls: 'sent' },
                'failed': { label: '❌ Échec', cls: 'rejected' }
            };
            var info = map[reply.status] || map['outlook-sent'];
            return '<span class="reply-badge ' + info.cls + '">' + info.label + '</span>';
        }

        // ---- RENDER FUNCTIONS ----
        function renderMessages(messages) {
            var tbody = document.getElementById('msgTableBody');
            var empty = document.getElementById('msgEmpty');
            var search = document.getElementById('msgSearch')?.value.toLowerCase() || '';
            var filter = document.getElementById('msgFilter')?.value || 'all';
            var filtered = messages.filter(function(m) {
                var matchSearch = (m.name || '').toLowerCase().includes(search) ||
                    (m.email || '').toLowerCase().includes(search) ||
                    (m.subject || '').toLowerCase().includes(search) ||
                    (m.message || '').toLowerCase().includes(search);
                var matchFilter = filter === 'all' || m.status === filter;
                return matchSearch && matchFilter;
            });
            if (filtered.length === 0) {
                tbody.innerHTML = '';
                if (empty) empty.style.display = 'block';
                return;
            }
            if (empty) empty.style.display = 'none';
            var html = '';
            for (var i = 0; i < filtered.length; i++) {
                var m = filtered[i];
                var reply = m.reply || { status: 'none', content: '', type: '', sentAt: '' };
                var replyBadge = getReplyBadge(reply);
                var viewReplyBtn = (reply.status !== 'none' && reply.content) ?
                    '<button class="btn-view-reply" data-id="' + m._id + '" data-type="message"><i class="fas fa-eye"></i></button>' :
                    '';

                var truncatedMsg = truncateWords(m.message, 8);

                var statusBadge = '';
                if (m.status === 'pending') statusBadge =
                    '<span class="badge badge-pending"><i class="fas fa-clock"></i> En attente</span>';
                else if (m.status === 'approved') statusBadge =
                    '<span class="badge badge-approved"><i class="fas fa-check"></i> Approuvé</span>';
                else if (m.status === 'replied') statusBadge =
                    '<span class="badge badge-replied"><i class="fas fa-reply"></i> Répondu</span>';
                else if (m.status === 'rejected') statusBadge =
                    '<span class="badge badge-rejected"><i class="fas fa-times"></i> Rejeté</span>';
                else statusBadge =
                '<span class="badge badge-pending"><i class="fas fa-clock"></i> En attente</span>';

                if (reply.status !== 'none' && m.status === 'pending') {
                    statusBadge =
                        '<span class="badge badge-replied"><i class="fas fa-reply"></i> Répondu</span>';
                    updateContact(m._id, { status: 'replied' }).catch(function() {});
                }

                var bodyText = 'Bonjour ' + (m.name || '') +
                    ',\n\nNous avons bien reçu votre message concernant "' + (m.subject || '') +
                    '".\n\nNotre équipe reviendra vers vous.\n\nCordialement,\nCACS Africa';

                var aiReplyHtml =
                    '<button class="btn-ai-reply" data-email="' + m.email +
                    '" data-name="' + (m.name || '') + '" data-message="' + (m.message || '') +
                    '" data-subject="' + (m.subject || '') + '" data-type="message" data-id="' + m._id +
                    '"><i class="fas fa-robot"></i></button>';

                html += '<tr><td><strong>' + (m.name || '—') + '</strong></td><td>' + (m.email || '—') +
                    '</td><td>' + (m.subject || '—') + '</td><td style="max-width:200px;word-break:break-word;font-size:.75rem;" title="' +
                    (m.message || '') + '">' + truncatedMsg +
                    '</td><td style="font-size:.65rem;color:var(--text-secondary);">' + new Date(m.createdAt)
                    .toLocaleDateString() +
                    '</td><td>' + replyBadge + ' ' + viewReplyBtn +
                    '</td><td>' + statusBadge +
                    '</td><td class="actions">' +
                    '<button class="btn-reply-mail" data-email="' + m.email +
                    '" data-subject="Re: ' + (m.subject || '') + '" data-body="' + encodeURIComponent(bodyText) +
                    '" data-id="' + m._id + '"><i class="fas fa-envelope"></i></button>' + aiReplyHtml +
                    '<button class="btn-delete-msg" data-id="' + m._id +
                    '"><i class="fas fa-trash-alt"></i></button></td></tr>';
            }
            tbody.innerHTML = html;
            attachAdminEvents(tbody);
        }

        function renderMemberships(memberships) {
            var tbody = document.getElementById('membershipTableBody');
            var empty = document.getElementById('membershipEmpty');
            var search = document.getElementById('membershipSearch')?.value.toLowerCase() || '';
            var filter = document.getElementById('membershipFilter')?.value || 'all';
            var filtered = memberships.filter(function(m) {
                var matchSearch = (m.name || '').toLowerCase().includes(search) ||
                    (m.email || '').toLowerCase().includes(search) ||
                    (m.company || '').toLowerCase().includes(search) ||
                    (m.country || '').toLowerCase().includes(search);
                var matchFilter = filter === 'all' || m.status === filter;
                return matchSearch && matchFilter;
            });
            if (filtered.length === 0) {
                tbody.innerHTML = '';
                if (empty) empty.style.display = 'block';
                return;
            }
            if (empty) empty.style.display = 'none';
            var html = '';
            for (var i = 0; i < filtered.length; i++) {
                var m = filtered[i];
                var reply = m.reply || { status: 'none', content: '', type: '', sentAt: '' };
                var replyBadge = getReplyBadge(reply);
                var viewReplyBtn = (reply.status !== 'none' && reply.content) ?
                    '<button class="btn-view-reply" data-id="' + m._id + '" data-type="membership"><i class="fas fa-eye"></i></button>' :
                    '';

                var statusBadge = '';
                if (m.status === 'pending') statusBadge =
                    '<span class="badge badge-pending"><i class="fas fa-clock"></i> En attente</span>';
                else if (m.status === 'approved') statusBadge =
                    '<span class="badge badge-approved"><i class="fas fa-check"></i> Approuvé</span>';
                else if (m.status === 'replied') statusBadge =
                    '<span class="badge badge-replied"><i class="fas fa-reply"></i> Répondu</span>';
                else if (m.status === 'rejected') statusBadge =
                    '<span class="badge badge-rejected"><i class="fas fa-times"></i> Rejeté</span>';
                else statusBadge =
                '<span class="badge badge-pending"><i class="fas fa-clock"></i> En attente</span>';

                if (reply.status !== 'none' && m.status === 'pending') {
                    statusBadge =
                        '<span class="badge badge-replied"><i class="fas fa-reply"></i> Répondu</span>';
                    updateContact(m._id, { status: 'replied' }).catch(function() {});
                }

                var bodyText = 'Bonjour ' + (m.name || '') +
                    ',\n\nNous avons bien reçu votre demande d\'adhésion.\n\nNotre équipe reviendra vers vous.\n\nCordialement,\nCACS Africa';

                var aiReplyHtml =
                    '<button class="btn-ai-reply" data-email="' + m.email +
                    '" data-name="' + (m.name || '') + '" data-message="' + (m.message || 'Demande d\'adhésion') +
                    '" data-subject="Demande d\'adhésion" data-type="membership" data-id="' + m._id +
                    '"><i class="fas fa-robot"></i></button>';

                html += '<tr><td><strong>' + (m.name || '—') + '</strong></td><td>' + (m.email || '—') +
                    '</td><td>' + (m.company || '—') + '</td><td>' + (m.country || '—') +
                    '</td><td style="font-size:.65rem;color:var(--text-secondary);">' + new Date(m.createdAt)
                    .toLocaleDateString() +
                    '</td><td>' + replyBadge + ' ' + viewReplyBtn +
                    '</td><td>' + statusBadge +
                    '</td><td class="actions">' +
                    '<button class="btn-reply-mail" data-email="' + m.email +
                    '" data-subject="Re: Demande d\'adhésion" data-body="' + encodeURIComponent(bodyText) +
                    '" data-id="' + m._id + '"><i class="fas fa-envelope"></i></button>' + aiReplyHtml +
                    '<button class="btn-delete-msg" data-id="' + m._id +
                    '"><i class="fas fa-trash-alt"></i></button>' +
                    (m.status === 'pending' ? '<button class="btn-approve" data-id="' + m._id +
                        '"><i class="fas fa-check"></i></button><button class="btn-reject" data-id="' + m._id +
                        '"><i class="fas fa-times"></i></button>' :
                        '') +
                    '</td></tr>';
            }
            tbody.innerHTML = html;
            attachAdminEvents(tbody);
        }

        function renderRecentActivity(contacts) {
            var tbody = document.getElementById('recentActivityBody');
            if (!tbody) return;
            var activities = [];
            for (var i = 0; i < contacts.length; i++) {
                var c = contacts[i];
                var type = c.type === 'membership' ? 'Adhésion' : 'Message';
                var detail = c.name + (c.subject ? ' — ' + c.subject : '');
                var statusText = c.status === 'pending' ? 'En attente' : c.status === 'approved' ? 'Approuvé' :
                    c.status === 'replied' ? 'Répondu' : 'Rejeté';
                activities.push({
                    type: type,
                    detail: detail,
                    status: statusText,
                    date: new Date(c.createdAt),
                    sort: new Date(c.createdAt).getTime()
                });
                if (c.reply && c.reply.status !== 'none') {
                    activities.push({
                        type: 'Réponse',
                        detail: 'Réponse à ' + c.name,
                        status: '✅ Répondu',
                        date: new Date(c.reply.sentAt || c.createdAt),
                        sort: new Date(c.reply.sentAt || c.createdAt).getTime()
                    });
                }
            }
            activities.sort(function(a, b) { return b.sort - a.sort; });
            var recent = activities.slice(0, 5);
            var html = '';
            for (var i = 0; i < recent.length; i++) {
                var a = recent[i];
                var statusClass = a.status.includes('Répondu') ? 'badge-approved' : a.status.includes('Reçu') ?
                    'badge-pending' : 'badge-pending';
                html += '<tr><td>' + a.type + '</td><td>' + a.detail + '</td><td><span class="badge ' +
                    statusClass + '">' + a.status + '</span></td><td style="font-size:.65rem;color:var(--text-secondary);">' +
                    a.date.toLocaleDateString() + ' ' + a.date.toLocaleTimeString([], { hour: '2-digit',
                        minute: '2-digit' }) + '</td></tr>';
            }
            tbody.innerHTML = html;
        }

        // ---- ATTACH ADMIN EVENTS ----
        function attachAdminEvents(container) {
            container.querySelectorAll('.btn-ai-reply').forEach(function(btn) {
                btn.addEventListener('click', function() {
                    var target = {
                        email: this.dataset.email || '',
                        name: this.dataset.name || '',
                        message: this.dataset.message || '',
                        subject: this.dataset.subject || '',
                        type: this.dataset.type || 'general',
                        id: this.dataset.id || ''
                    };
                    openAiReplyModal(target);
                });
            });

            container.querySelectorAll('.btn-view-reply').forEach(function(btn) {
                btn.addEventListener('click', async function() {
                    var id = this.dataset.id;
                    var type = this.dataset.type;
                    try {
                        var contacts = await fetchContacts({});
                        var item = contacts.find(function(c) { return c._id === id; });
                        if (!item || !item.reply || !item.reply.content) {
                            showToast('Aucune réponse trouvée.', 'info');
                            return;
                        }
                        openReplyModal(item, type);
                    } catch (err) {
                        showToast('Erreur: ' + err.message, 'error');
                    }
                });
            });

            container.querySelectorAll('.btn-reply-mail').forEach(function(btn) {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    var email = this.dataset.email;
                    var subject = this.dataset.subject || '';
                    var body = decodeURIComponent(this.dataset.body || '');
                    var id = this.dataset.id;
                    var mailto = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) +
                        '&body=' + encodeURIComponent(body);
                    window.location.href = mailto;
                    if (id) {
                        updateContact(id, {
                            status: 'replied',
                            reply: { status: 'prepared', content: body, type: 'manual',
                                sentAt: new Date().toISOString() }
                        }).then(function() { refreshAll(); }).catch(function() {});
                    }
                });
            });

            container.querySelectorAll('.btn-delete-msg').forEach(function(btn) {
                btn.addEventListener('click', async function() {
                    var id = this.dataset.id;
                    var confirmed = await openConfirm(
                        '<i class="fas fa-trash-alt"></i> Supprimer',
                        'Voulez-vous vraiment supprimer ce message définitivement ?',
                        'fas fa-exclamation-triangle',
                        true
                    );
                    if (!confirmed) return;
                    try {
                        await deleteContact(id);
                        refreshAll();
                        showToast('🗑 Supprimé', 'info');
                    } catch (err) {
                        showToast('❌ Erreur: ' + err.message, 'error');
                    }
                });
            });

            container.querySelectorAll('.btn-approve').forEach(function(btn) {
                btn.addEventListener('click', async function() {
                    var id = this.dataset.id;
                    try {
                        await updateContact(id, { status: 'approved' });
                        refreshAll();
                        showToast('✅ Approuvé', 'success');
                    } catch (err) {
                        showToast('❌ Erreur: ' + err.message, 'error');
                    }
                });
            });

            container.querySelectorAll('.btn-reject').forEach(function(btn) {
                btn.addEventListener('click', async function() {
                    var id = this.dataset.id;
                    try {
                        await updateContact(id, { status: 'rejected' });
                        refreshAll();
                        showToast('❌ Rejeté', 'error');
                    } catch (err) {
                        showToast('❌ Erreur: ' + err.message, 'error');
                    }
                });
            });
        }

        // ---- REPLY MODAL ----
        var replyModal = document.getElementById('replyModal');
        var replyModalClose = document.getElementById('replyModalClose');
        var replyModalCloseBtn = document.getElementById('replyModalCloseBtn');
        var replyOriginalContent = document.getElementById('replyOriginalContent');
        var replyContentText = document.getElementById('replyContentText');
        var replyTypeLabel = document.getElementById('replyTypeLabel');
        var replyDateLabel = document.getElementById('replyDateLabel');
        var replyStatusLabel = document.getElementById('replyStatusLabel');
        var replyModalCopy = document.getElementById('replyModalCopy');

        function openReplyModal(item, type) {
            var reply = item.reply || {};
            var typeMap = { 'ai-generated': 'IA générée', 'outlook-sent': 'Outlook', 'manual': 'Manuelle',
                'auto': 'Auto-réponse', 'prepared': 'Préparée', 'sent': 'Envoyée', 'failed': 'Échec',
                'none': 'Aucune' };
            var statusMap = { 'ai-generated': 'Générée par IA', 'outlook-sent': 'Envoyée (Outlook)',
                'manual': 'Manuelle', 'auto': 'Auto-réponse IA', 'prepared': 'Préparée dans Outlook',
                'sent': 'Envoyée automatiquement', 'failed': 'Échec envoi', 'none': 'En attente' };

            var original = '';
            if (type === 'membership') {
                original = 'Demande d\'adhésion\n\nNom: ' + (item.name || '') + '\nEmail: ' + (item.email || '') +
                    '\nEntreprise: ' + (item.company || '') + '\nPays: ' + (item.country || '') +
                    '\nMessage: ' + (item.message || '');
            } else {
                original = 'Nom: ' + (item.name || '') + '\nEmail: ' + (item.email || '') + '\nSujet: ' + (item
                    .subject || '') + '\n\n' + (item.message || '');
            }

            replyOriginalContent.textContent = original;
            replyContentText.textContent = reply.content || 'Aucune réponse.';
            replyTypeLabel.textContent = typeMap[reply.status] || '—';
            replyDateLabel.textContent = reply.sentAt ? new Date(reply.sentAt).toLocaleString() : '—';
            replyStatusLabel.textContent = statusMap[reply.status] || '—';
            replyModal.classList.add('open');
        }

        function closeReplyModal() { replyModal.classList.remove('open'); }
        if (replyModalClose) replyModalClose.addEventListener('click', closeReplyModal);
        if (replyModalCloseBtn) replyModalCloseBtn.addEventListener('click', closeReplyModal);
        replyModal?.addEventListener('click', function(e) { if (e.target === this) closeReplyModal(); });
        if (replyModalCopy) {
            replyModalCopy.addEventListener('click', function() {
                var text = replyContentText.textContent;
                if (!text || text === 'Aucune réponse.') { showToast('Aucun contenu.', 'info'); return; }
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(text).then(function() {
                        showToast('📋 Copié !', 'success');
                    }).catch(function() { fallbackCopy(text); });
                } else { fallbackCopy(text); }
            });
        }

        // ---- AI REPLY MODAL ----
        var aiModal = document.getElementById('aiReplyModal');
        var aiModalClose = document.getElementById('aiModalClose');
        var aiLoading = document.getElementById('aiLoading');
        var aiResponseArea = document.getElementById('aiResponseArea');
        var aiReplyBody = document.getElementById('aiReplyBody');
        var aiContextInfo = document.getElementById('aiContextInfo');
        var aiModalSendOutlook = document.getElementById('aiModalSendOutlook');
        var aiModalRegenerate = document.getElementById('aiModalRegenerate');
        var aiModalCopyEl = document.getElementById('aiModalCopy');
        var currentAiTarget = null;

        function openAiReplyModal(target) {
            currentAiTarget = target;
            aiModal.classList.add('open');
            aiLoading.style.display = 'block';
            aiResponseArea.style.display = 'none';
            aiReplyBody.value = '';
            generateAiReply(target);
        }

        function closeAiReplyModal() {
            aiModal.classList.remove('open');
            currentAiTarget = null;
        }
        if (aiModalClose) aiModalClose.addEventListener('click', closeAiReplyModal);
        aiModal?.addEventListener('click', function(e) { if (e.target === this) closeAiReplyModal(); });
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeAiReplyModal(); });

        async function generateAiReply(target) {
            try {
                var resp = await generateAIReply(target.id);
                aiLoading.style.display = 'none';
                aiResponseArea.style.display = 'block';

                let reply = resp.reply || 'Aucune réponse générée.';
                // Check for "not found" keywords and replace with custom message
                if (reply.includes("not found") || reply.includes("no information") || reply.includes("don't have") || reply.toLowerCase().includes("désolé") || reply.length < 10) {
                    reply = "Je n'ai pas cette information dans ma base de données. Veuillez contacter notre équipe pour plus de détails.";
                }
                aiReplyBody.value = reply;
                aiContextInfo.textContent = 'Réponse pour ' + (target.name || target.email || 'le destinataire');
            } catch (err) {
                aiLoading.style.display = 'none';
                aiResponseArea.style.display = 'block';
                aiReplyBody.value = '❌ Erreur : ' + err.message;
            }
        }

        if (aiModalSendOutlook) {
            aiModalSendOutlook.addEventListener('click', function() {
                var body = aiReplyBody.value.trim();
                if (!body) { showToast('❌ La réponse est vide.', 'error'); return; }
                if (!currentAiTarget || !currentAiTarget.email) {
                    showToast('❌ Adresse email manquante.', 'error');
                    return;
                }
                updateContact(currentAiTarget.id, {
                    status: 'replied',
                    reply: {
                        status: 'prepared',
                        content: body,
                        type: 'manual',
                        sentAt: new Date().toISOString()
                    }
                }).then(function() {
                    var subject = 'Re: ' + (currentAiTarget.subject || 'Votre message');
                    var mailto = 'mailto:' + currentAiTarget.email + '?subject=' + encodeURIComponent(subject) +
                        '&body=' + encodeURIComponent(body);
                    window.location.href = mailto;
                    showToast('📤 Réponse préparée dans Outlook — cliquez sur Envoyer', 'success');
                    refreshAll();
                    closeAiReplyModal();
                }).catch(function(err) {
                    showToast('❌ Erreur: ' + err.message, 'error');
                });
            });
        }
        if (aiModalRegenerate) {
            aiModalRegenerate.addEventListener('click', function() {
                if (!currentAiTarget) return;
                aiLoading.style.display = 'block';
                aiResponseArea.style.display = 'none';
                generateAiReply(currentAiTarget);
            });
        }
        if (aiModalCopyEl) {
            aiModalCopyEl.addEventListener('click', function() {
                var text = aiReplyBody.value;
                if (!text) { showToast('Aucun texte.', 'info'); return; }
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(text).then(function() {
                        showToast('📋 Copié !', 'success');
                    }).catch(function() { fallbackCopy(text); });
                } else { fallbackCopy(text); }
            });
        }

        // ---- CHARTS ----
        var messagesChartInstance = null;
        var membershipsChartInstance = null;
        var statusChartInstance = null;

        function initCharts() {
            fetchContacts({}).then(function(contacts) {
                var msgs = contacts.filter(function(c) { return c.type === 'contact' || !c.type; });
                var members = contacts.filter(function(c) { return c.type === 'membership'; });

                var days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
                var msgCounts = [0, 0, 0, 0, 0, 0, 0];
                var memCounts = [0, 0, 0, 0, 0, 0, 0];
                var now = new Date();

                msgs.forEach(function(m) {
                    var d = new Date(m.createdAt);
                    var diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
                    if (diff >= 0 && diff < 7) {
                        msgCounts[6 - diff]++;
                    }
                });

                members.forEach(function(m) {
                    var d = new Date(m.createdAt);
                    var diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
                    if (diff >= 0 && diff < 7) {
                        memCounts[6 - diff]++;
                    }
                });

                var ctx1 = document.getElementById('messagesChart')?.getContext('2d');
                if (ctx1) {
                    if (messagesChartInstance) messagesChartInstance.destroy();
                    messagesChartInstance = new Chart(ctx1, {
                        type: 'bar',
                        data: {
                            labels: days,
                            datasets: [{
                                label: 'Messages',
                                data: msgCounts,
                                backgroundColor: 'rgba(13,48,130,0.65)',
                                borderColor: 'rgba(13,48,130,1)',
                                borderWidth: 2,
                                borderRadius: 4
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                }

                var ctx2 = document.getElementById('membershipsChart')?.getContext('2d');
                if (ctx2) {
                    if (membershipsChartInstance) membershipsChartInstance.destroy();
                    membershipsChartInstance = new Chart(ctx2, {
                        type: 'line',
                        data: {
                            labels: days,
                            datasets: [{
                                label: 'Adhésions',
                                data: memCounts,
                                borderColor: '#F2B705',
                                backgroundColor: 'rgba(242,183,5,0.1)',
                                fill: true,
                                tension: 0.3,
                                pointBackgroundColor: '#F2B705',
                                borderWidth: 2
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                }

                var pending = msgs.filter(function(m) { return m.status === 'pending'; }).length;
                var approved = msgs.filter(function(m) { return m.status === 'approved' || m.status === 'replied'; })
                    .length;
                var rejected = msgs.filter(function(m) { return m.status === 'rejected'; }).length;

                var ctx3 = document.getElementById('statusChart')?.getContext('2d');
                if (ctx3) {
                    if (statusChartInstance) statusChartInstance.destroy();
                    statusChartInstance = new Chart(ctx3, {
                        type: 'doughnut',
                        data: {
                            labels: ['En attente', 'Approuvés', 'Rejetés'],
                            datasets: [{
                                data: [pending, approved, rejected],
                                backgroundColor: ['#F2B705', '#009B4D', '#E31E24'],
                                borderWidth: 0
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    position: 'bottom',
                                    labels: {
                                        boxWidth: 12,
                                        padding: 8,
                                        font: { size: 10 }
                                    }
                                }
                            },
                            cutout: '65%'
                        }
                    });
                }
            }).catch(function(err) { console.error('Chart error:', err); });
        }

        // ---- REFRESH ALL ----
        async function refreshAll() {
            try {
                var contacts = await fetchContacts({});
                var messages = contacts.filter(function(c) { return c.type === 'contact' || !c.type; });
                var memberships = contacts.filter(function(c) { return c.type === 'membership'; });

                var totalMessages = messages.length;
                var pendingMessages = messages.filter(function(c) { return c.status === 'pending'; }).length;
                var approvedMessages = messages.filter(function(c) { return c.status === 'approved' || c.status ===
                        'replied'; }).length;

                var totalMemberships = memberships.length;
                var pendingMemberships = memberships.filter(function(c) { return c.status === 'pending'; }).length;
                var approvedMemberships = memberships.filter(function(c) { return c.status === 'approved' || c
                        .status === 'replied'; }).length;

                var replied = contacts.filter(function(c) { return c.reply && c.reply.status !== 'none'; }).length;

                document.getElementById('statTotalMessages').textContent = totalMessages;
                document.getElementById('statPendingMessages').textContent = pendingMessages;
                document.getElementById('statApprovedMessages').textContent = approvedMessages;
                document.getElementById('statTotalMemberships').textContent = totalMemberships;
                document.getElementById('statPendingMemberships').textContent = pendingMemberships;
                document.getElementById('statApprovedMemberships').textContent = approvedMemberships;
                document.getElementById('statRepliesCount').textContent = replied;

                document.getElementById('sidebarMessagesBadge').textContent = pendingMessages;
                document.getElementById('sidebarMembershipsBadge').textContent = pendingMemberships;

                var topbarBadge = document.getElementById('topbarBadge');
                var totalPending = pendingMessages + pendingMemberships;
                if (topbarBadge) {
                    if (totalPending > 0) {
                        topbarBadge.style.display = 'inline';
                        topbarBadge.textContent = totalPending;
                    } else {
                        topbarBadge.style.display = 'none';
                    }
                }

                updateTopbarNotifications(contacts);

                renderMessages(messages);
                renderMemberships(memberships);
                renderRecentActivity(contacts);

            } catch (err) {
                showToast('❌ Erreur chargement: ' + err.message, 'error');
            }
        }

        // ---- TOPBAR NOTIFICATIONS ----
        function updateTopbarNotifications(contacts) {
            var list = document.getElementById('topbarNotifList');
            if (!list) return;
            var pending = contacts.filter(function(c) { return c.status === 'pending'; }).slice(0, 10);
            if (pending.length === 0) {
                list.innerHTML =
                    '<div class="empty-state"><i class="fas fa-check-circle"></i> Aucune notification en attente</div>';
                return;
            }
            var html = '';
            for (var i = 0; i < pending.length; i++) {
                var c = pending[i];
                var type = c.type === 'membership' ? 'Adhésion' : 'Message';
                var typeClass = c.type === 'membership' ? 'membership' : 'message';
                html += '<div class="list-item">' +
                    '<span class="badge-type ' + typeClass + '">' + type + '</span>' +
                    '<span class="item-title">' + (c.name || 'Anonyme') + '</span>' +
                    '<div class="item-desc">' + (c.subject || c.message || '').slice(0, 60) + ((
                        c.subject || c.message || '').length > 60 ? '...' : '') + '</div>' +
                    '<span class="time">' + new Date(c.createdAt).toLocaleString() + '</span>' +
                    '</div>';
            }
            list.innerHTML = html;
        }

        // ---- TOPBAR NOTIFICATION TOGGLE ----
        var bell = document.getElementById('topbarBell');
        var notifDropdown = document.getElementById('topbarNotifDropdown');

        if (bell) {
            bell.addEventListener('click', function(e) {
                e.stopPropagation();
                notifDropdown.classList.toggle('open');
            });
        }

        document.addEventListener('click', function(e) {
            var wrap = document.getElementById('notifWrap');
            if (wrap && !wrap.contains(e.target)) {
                notifDropdown.classList.remove('open');
            }
        });

        document.getElementById('markAllNotif')?.addEventListener('click', function() {
            var items = document.querySelectorAll('#topbarNotifList .list-item');
            if (items.length === 0) return;
            document.getElementById('topbarBadge').style.display = 'none';
            document.getElementById('topbarNotifList').innerHTML =
                '<div class="empty-state"><i class="fas fa-check-circle"></i> Toutes les notifications sont lues</div>';
            setTimeout(function() {
                notifDropdown.classList.remove('open');
            }, 600);
            showToast('✅ Toutes les notifications marquées comme lues', 'success');
        });

        // ---- SIDEBAR NAVIGATION ----
        var sidebarLinks = document.querySelectorAll('.sidebar-nav a[data-section]');
        var adminSections = {
            dashboard: document.getElementById('section-dashboard'),
            messages: document.getElementById('section-messages'),
            memberships: document.getElementById('section-memberships'),
            'ai-settings': document.getElementById('section-ai-settings'),
            'site-settings': document.getElementById('section-site-settings'),
        };

        function showAdminSection(sectionId) {
            for (var key in adminSections) {
                if (adminSections[key]) {
                    adminSections[key].style.display = (key === sectionId) ? 'block' : 'none';
                }
            }
            sidebarLinks.forEach(function(link) {
                link.classList.toggle('active', link.dataset.section === sectionId);
            });
            document.getElementById('adminSidebar').classList.remove('open');
            document.getElementById('sidebarOverlay').classList.remove('active');
        }

        sidebarLinks.forEach(function(link) {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                var section = this.dataset.section;
                if (section === 'public-site') { window.location.href = 'index.html'; return; }
                showAdminSection(section);
                if (section === 'dashboard') { setTimeout(initCharts, 200); }
            });
        });

        // ---- SIDEBAR TOGGLE (mobile) ----
        var sidebarOverlay = document.getElementById('sidebarOverlay');
        var adminSidebar = document.getElementById('adminSidebar');
        document.querySelector('.brand-side')?.addEventListener('click', function() {
            if (window.innerWidth <= 1024) {
                adminSidebar.classList.toggle('open');
                sidebarOverlay.classList.toggle('active');
            }
        });
        sidebarOverlay?.addEventListener('click', function() {
            adminSidebar.classList.remove('open');
            this.classList.remove('active');
        });

        // ---- LOGOUT (with confirm) ----
        document.getElementById('adminLogout')?.addEventListener('click', async function() {
            var confirmed = await openConfirm(
                '<i class="fas fa-sign-out-alt"></i> Déconnexion',
                'Voulez-vous vraiment vous déconnecter ?',
                'fas fa-sign-out-alt',
                false
            );
            if (confirmed) {
                removeToken();
                window.location.href = 'login.html';
            }
        });

        // ---- AI SETTINGS ----
        var autoReplyToggle = document.getElementById('autoReplyToggle');
        var autoReplyStatus = document.getElementById('autoReplyStatus');
        var membershipAutoReplyToggle = document.getElementById('membershipAutoReplyToggle');
        var membershipAutoReplyStatus = document.getElementById('membershipAutoReplyStatus');

        function updateAutoReplyStatus() {
            if (autoReplyToggle && autoReplyStatus) {
                var on = autoReplyToggle.checked;
                autoReplyStatus.textContent = on ? 'Activé' : 'Désactivé';
                autoReplyStatus.className = 'status ' + (on ? 'on' : 'off');
            }
        }

        function updateMembershipAutoReplyStatus() {
            if (membershipAutoReplyToggle && membershipAutoReplyStatus) {
                var on = membershipAutoReplyToggle.checked;
                membershipAutoReplyStatus.textContent = on ? 'Activé' : 'Désactivé';
                membershipAutoReplyStatus.className = 'status ' + (on ? 'on' : 'off');
            }
        }

        async function loadSettings() {
            try {
                var settings = await fetchSettings();
                document.getElementById('aiProvider').value = settings.provider || 'gemini';
                document.getElementById('geminiApiKey').value = settings.apiKey || '';
                document.getElementById('autoReplyToggle').checked = settings.autoReply || false;
                document.getElementById('membershipAutoReplyToggle').checked = settings.membershipAutoReply || false;
                document.getElementById('chatbotEnabled').checked = settings.chatbotEnabled !== false;
                document.getElementById('gmailUser').value = settings.gmailUser || '';
                document.getElementById('gmailAppPassword').value = settings.gmailAppPassword || '';

                if (settings.pdfName && settings.pdfText) {
                    document.getElementById('pdfPreview').style.display = 'block';
                    document.getElementById('pdfName').textContent = settings.pdfName;
                    document.getElementById('pdfSize').textContent = (settings.pdfSize / 1024).toFixed(1) + ' KB';
                    document.getElementById('pdfDate').textContent = settings.pdfDate ? new Date(settings.pdfDate)
                        .toLocaleDateString() : '';
                } else {
                    document.getElementById('pdfPreview').style.display = 'none';
                }

                document.getElementById('siteName').value = settings.siteName || 'CACS Africa';
                document.getElementById('siteTagline').value = settings.siteTagline || 'Chambre Africaine du Commerce';
                document.getElementById('siteEmail').value = settings.siteEmail || 'contact@cacs-africa.org';
                document.getElementById('sitePhone').value = settings.sitePhone || '+212 6xx-xxxxxx';
                document.getElementById('siteAddress').value = settings.siteAddress || 'Abidjan, Côte d\'Ivoire';
                document.getElementById('socialLinkedin').value = settings.socialLinkedin ||
                    'https://linkedin.com/company/cacs-africa';
                document.getElementById('socialTwitter').value = settings.socialTwitter ||
                    'https://twitter.com/cacs_africa';
                document.getElementById('socialYoutube').value = settings.socialYoutube ||
                    'https://youtube.com/c/cacs-africa';

                document.getElementById('agentName').value = settings.agentName || 'AgentIA';
                document.getElementById('agentDesc').value = settings.agentDesc ||
                    'L\'assistant intelligent de votre site.';
                document.getElementById('agentWelcome').value = settings.agentWelcome ||
                    '👋 Posez-moi une question, je vous répondrai.';

                updateAutoReplyStatus();
                updateMembershipAutoReplyStatus();
            } catch (err) {
                showToast('Erreur chargement settings: ' + err.message, 'error');
            }
        }

        // ---- SETTINGS FORMS ----
        document.getElementById('settingsFormBrand')?.addEventListener('submit', async function(e) {
            e.preventDefault();
            var data = {
                siteName: document.getElementById('siteName').value.trim(),
                siteTagline: document.getElementById('siteTagline').value.trim(),
                agentName: document.getElementById('agentName').value.trim(),
                agentDesc: document.getElementById('agentDesc').value.trim(),
                agentWelcome: document.getElementById('agentWelcome').value.trim(),
            };
            try {
                await updateSettings(data);
                document.getElementById('settingsSuccess').style.display = 'block';
                setTimeout(function() { document.getElementById('settingsSuccess').style.display = 'none'; },
                3000);
                showToast('✅ Paramètres enregistrés', 'success');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        document.getElementById('settingsFormContact')?.addEventListener('submit', async function(e) {
            e.preventDefault();
            var data = {
                siteEmail: document.getElementById('siteEmail').value.trim(),
                sitePhone: document.getElementById('sitePhone').value.trim(),
                siteAddress: document.getElementById('siteAddress').value.trim(),
                socialLinkedin: document.getElementById('socialLinkedin').value.trim(),
                socialTwitter: document.getElementById('socialTwitter').value.trim(),
                socialYoutube: document.getElementById('socialYoutube').value.trim(),
            };
            try {
                await updateSettings(data);
                document.getElementById('settingsSuccess').style.display = 'block';
                setTimeout(function() { document.getElementById('settingsSuccess').style.display = 'none'; },
                3000);
                showToast('✅ Coordonnées enregistrées', 'success');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        document.getElementById('settingsFormAppearance')?.addEventListener('submit', function(e) {
            e.preventDefault();
            showToast('✅ Apparence mise à jour', 'success');
        });

        document.getElementById('settingsFormAdvanced')?.addEventListener('submit', function(e) {
            e.preventDefault();
            showToast('✅ Paramètres avancés enregistrés', 'success');
        });

        // ---- AI SETTINGS FORM ----
        document.getElementById('aiSettingsForm')?.addEventListener('submit', async function(e) {
            e.preventDefault();
            var data = {
                provider: document.getElementById('aiProvider').value,
                apiKey: document.getElementById('geminiApiKey').value.trim(),
                autoReply: document.getElementById('autoReplyToggle').checked,
                membershipAutoReply: document.getElementById('membershipAutoReplyToggle').checked,
                chatbotEnabled: document.getElementById('chatbotEnabled').checked,
                gmailUser: document.getElementById('gmailUser').value.trim(),
                gmailAppPassword: document.getElementById('gmailAppPassword').value.trim(),
            };
            try {
                await updateSettings(data);
                document.getElementById('aiSettingsSuccess').style.display = 'block';
                setTimeout(function() { document.getElementById('aiSettingsSuccess').style.display = 'none'; },
                3000);
                showToast('✅ Paramètres IA enregistrés', 'success');
                updateAutoReplyStatus();
                updateMembershipAutoReplyStatus();
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        // ---- PDF UPLOAD ----
        document.getElementById('pdfFileInput')?.addEventListener('change', async function(e) {
            var file = e.target.files[0];
            if (!file) return;
            var isPDF = file.type === 'application/pdf';
            var isJSON = file.type === 'application/json' || file.name.endsWith('.json');
            if (!isPDF && !isJSON) {
                showToast('❌ Sélectionnez un PDF ou JSON.', 'error');
                return;
            }
            try {
                var text = '';
                if (isPDF) {
                    var arrayBuffer = await file.arrayBuffer();
                    var pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                    var fullText = '';
                    for (var i = 1; i <= pdf.numPages; i++) {
                        var page = await pdf.getPage(i);
                        var content = await page.getTextContent();
                        for (var j = 0; j < content.items.length; j++) {
                            fullText += content.items[j].str + ' ';
                        }
                    }
                    text = fullText.trim();
                } else {
                    var jsonText = await file.text();
                    var json = JSON.parse(jsonText);
                    text = JSON.stringify(json, null, 2);
                }
                await updateSettings({
                    pdfText: text,
                    pdfName: file.name,
                    pdfSize: file.size,
                    pdfDate: new Date().toISOString(),
                });
                document.getElementById('pdfPreview').style.display = 'block';
                document.getElementById('pdfName').textContent = file.name;
                document.getElementById('pdfSize').textContent = (file.size / 1024).toFixed(1) + ' KB';
                document.getElementById('pdfDate').textContent = new Date().toLocaleDateString();
                showToast('✅ Fichier chargé !', 'success');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
            this.value = '';
        });

        document.getElementById('pdfReplaceBtn')?.addEventListener('click', function() {
            document.getElementById('pdfFileInput').click();
        });
        document.getElementById('pdfDeleteBtn')?.addEventListener('click', async function() {
            var confirmed = await openConfirm(
                '<i class="fas fa-trash-alt"></i> Supprimer le fichier',
                'Voulez-vous vraiment supprimer la base de connaissances ?',
                'fas fa-exclamation-triangle',
                true
            );
            if (!confirmed) return;
            try {
                await updateSettings({ pdfText: '', pdfName: '', pdfSize: 0, pdfDate: '' });
                document.getElementById('pdfPreview').style.display = 'none';
                showToast('🗑 Fichier supprimé.', 'info');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });
        document.getElementById('pdfViewBtn')?.addEventListener('click', async function() {
            try {
                var settings = await fetchSettings();
                if (!settings.pdfText) { showToast('Aucun contenu.', 'info'); return; }
                alert('Extrait :\n\n' + settings.pdfText.slice(0, 1000) + '...');
            } catch (err) {
                showToast('Erreur: ' + err.message, 'error');
            }
        });

        document.getElementById('testApiBtn')?.addEventListener('click', async function() {
            var provider = document.getElementById('aiProvider').value;
            var apiKey = document.getElementById('geminiApiKey').value.trim();
            if (!apiKey) {
                document.getElementById('testResult').className = 'test-result error';
                document.getElementById('testResult').textContent = '❌ Entrez une clé API.';
                document.getElementById('testResult').style.display = 'block';
                return;
            }
            document.getElementById('testResult').className = 'test-result';
            document.getElementById('testResult').textContent = '⏳ Test...';
            document.getElementById('testResult').style.display = 'block';
            try {
                var resp = await fetch(API_BASE + '/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: 'Test' })
                });
                if (!resp.ok) throw new Error(await resp.text());
                document.getElementById('testResult').className = 'test-result success';
                document.getElementById('testResult').textContent = '✅ Connexion API réussie ! (' + provider
                    .toUpperCase() + ')';
                var settings = {
                    provider: provider,
                    apiKey: apiKey,
                    autoReply: document.getElementById('autoReplyToggle').checked,
                    membershipAutoReply: document.getElementById('membershipAutoReplyToggle').checked,
                    chatbotEnabled: document.getElementById('chatbotEnabled').checked,
                    gmailUser: document.getElementById('gmailUser').value.trim(),
                    gmailAppPassword: document.getElementById('gmailAppPassword').value.trim(),
                };
                await updateSettings(settings);
                showToast('✅ Paramètres enregistrés', 'success');
            } catch (err) {
                document.getElementById('testResult').className = 'test-result error';
                document.getElementById('testResult').textContent = '❌ Erreur: ' + err.message;
            }
        });

        // ---- AUTO-REPLY TOGGLES ----
        if (autoReplyToggle) {
            autoReplyToggle.addEventListener('change', function() {
                var enabled = this.checked;
                fetchSettings().then(function(settings) {
                    settings.autoReply = enabled;
                    updateSettings(settings).then(function() {
                        updateAutoReplyStatus();
                        showToast(enabled ? '🤖 Auto-réponse (messages) activée' :
                            '🤖 Auto-réponse (messages) désactivée', enabled ? 'success' :
                            'info');
                    }).catch(function(err) {
                        showToast('❌ Erreur: ' + err.message, 'error');
                        this.checked = !enabled;
                        updateAutoReplyStatus();
                    }.bind(this));
                }.bind(this)).catch(function(err) {
                    showToast('❌ Erreur: ' + err.message, 'error');
                    this.checked = !enabled;
                    updateAutoReplyStatus();
                }.bind(this));
            });
        }

        if (membershipAutoReplyToggle) {
            membershipAutoReplyToggle.addEventListener('change', function() {
                var enabled = this.checked;
                fetchSettings().then(function(settings) {
                    settings.membershipAutoReply = enabled;
                    updateSettings(settings).then(function() {
                        updateMembershipAutoReplyStatus();
                        showToast(enabled ? '🤖 Auto-réponse (adhésions) activée' :
                            '🤖 Auto-réponse (adhésions) désactivée', enabled ? 'success' :
                            'info');
                    }).catch(function(err) {
                        showToast('❌ Erreur: ' + err.message, 'error');
                        this.checked = !enabled;
                        updateMembershipAutoReplyStatus();
                    }.bind(this));
                }.bind(this)).catch(function(err) {
                    showToast('❌ Erreur: ' + err.message, 'error');
                    this.checked = !enabled;
                    updateMembershipAutoReplyStatus();
                }.bind(this));
            });
        }

        // ---- EXPORT CSV ----
        document.getElementById('exportAllCsv')?.addEventListener('click', async function() {
            try {
                var contacts = await fetchContacts({});
                var messages = contacts.filter(function(c) { return c.type === 'contact' || !c.type; });
                if (messages.length === 0) { showToast('Aucune donnée.', 'info'); return; }
                var headers = ['Nom', 'Email', 'Téléphone', 'Sujet', 'Message', 'Statut', 'Date', 'Réponse'];
                var rows = [];
                for (var i = 0; i < messages.length; i++) {
                    var m = messages[i];
                    var replyStatus = m.reply ? m.reply.status : 'none';
                    rows.push([
                        m.name || '', m.email || '', m.phone || '', m.subject || '',
                        m.message || '', m.status || '', new Date(m.createdAt).toLocaleDateString(),
                        replyStatus
                    ]);
                }
                var csv = headers.join(',') + '\n';
                for (var i = 0; i < rows.length; i++) { csv += rows[i].join(',') + '\n'; }
                var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = 'messages_CACS_' + new Date().toISOString().slice(0, 10) + '.csv';
                a.click();
                URL.revokeObjectURL(url);
                showToast('✅ CSV exporté !', 'success');
            } catch (err) {
                showToast('❌ Erreur: ' + err.message, 'error');
            }
        });

        document.getElementById('refreshDashboard')?.addEventListener('click', function() {
            refreshAll();
            setTimeout(initCharts, 200);
            showToast('🔄 Actualisé', 'info');
        });

        // ---- SEARCH/FILTER EVENTS ----
        document.getElementById('msgSearch')?.addEventListener('input', function() { refreshAll(); });
        document.getElementById('msgFilter')?.addEventListener('change', function() { refreshAll(); });
        document.getElementById('membershipSearch')?.addEventListener('input', function() { refreshAll(); });
        document.getElementById('membershipFilter')?.addEventListener('change', function() { refreshAll(); });

        // ---- INIT ----
        loadSettings().then(function() {
            refreshAll();
            setTimeout(initCharts, 300);
            showAdminSection('dashboard');
        });

        // ---- REFRESH EVERY 30 SECONDS ----
        setInterval(function() {
            refreshAll();
            setTimeout(initCharts, 200);
        }, 30000);

        console.log('🚀 CACS Africa · Agent IA — Dashboard chargé');
    }

})();