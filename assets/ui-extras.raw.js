2023-10-04

Assistant: ```javascript
(function() {
    'use strict';

    // Toast functionality
    function showToast(text) {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = text;
            toast.classList.remove('hidden');
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 2500);
        }
    }

    // Share button functionality
    document.addEventListener('click', function(event) {
        if (event.target && event.target.dataset.action === 'share') {
            try {
                navigator.clipboard.writeText(location.href).then(() => {
                    showToast('Ссылка скопирована');
                }).catch(() => {
                    const textarea = document.createElement('textarea');
                    textarea.value = location.href;
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textarea);
                    showToast('Ссылка скопирована');
                });
            } catch (error) {
                showToast('Не удалось скопировать ссылку');
            }
        }
    });

    // Link button functionality
    document.addEventListener('click', function(event) {
        if (event.target && event.target.dataset.action === 'link') {
            const prayerId = window.__openPrayerId;
            if (prayerId) {
                try {
                    navigator.clipboard.writeText(location.origin + location.pathname + '#prayer=' + prayerId).then(() => {
                        showToast('Ссылка на молитву скопирована');
                    }).catch(() => {
                        const textarea = document.createElement('textarea');
                        textarea.value = location.origin + location.pathname + '#prayer=' + prayerId;
                        document.body.appendChild(textarea);
                        textarea.select();
                        document.execCommand('copy');
                        document.body.removeChild(textarea);
                        showToast('Ссылка на молитву скопирована');
                    });
                } catch (error) {
                    showToast('Не удалось скопировать ссылку на молитву');
                }
            } else {
                showToast('Откройте молитву');
            }
        }
    });

    // PWA registration
    try {
        if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
            navigator.serviceWorker.register('sw.js').catch(error => {});
        }
    } catch (error) {}

    // Hash navigation handling
    window.addEventListener('hashchange', function() {
        const hash = location.hash;
        let targetElement;
        if (hash.startsWith('#prayer=')) {
            targetElement = document.querySelector(`[data-id="${hash.substring(8)}"]`);
        } else if (hash.startsWith('#place=')) {
            targetElement = document.querySelector(`[data-id="${hash.substring(6)}"]`);
        }
        if (targetElement) {
            targetElement.click();
        }
    });
})();
```