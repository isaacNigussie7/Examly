        document.addEventListener('DOMContentLoaded', function () {
            const navbar = document.getElementById('mainNavbar');
            const yearEl = document.getElementById('currentYear');
            const mobileSidebarEl = document.getElementById('mobileSidebar');
            const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
            const authModal = document.getElementById('authModal');
            const authForm = document.getElementById('examlyAuthForm');
            const authFeedback = document.getElementById('authFeedback');

            const welcomeView = document.getElementById('welcomeView');
            const examView = document.getElementById('examView');
            const viewSwitchers = document.querySelectorAll('.js-view-switch');
            const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

            const examQuestions = [
                {
                    category: 'Algorithms',
                    prompt: 'Which time complexity best describes binary search on a sorted array of n elements?',
                    options: [
                        'O(n) linear time',
                        'O(log n) logarithmic time',
                        'O(n log n) linearithmic time',
                        'O(1) constant time'
                    ],
                    correctIndex: 1
                },
                {
                    category: 'Data Structures',
                    prompt: 'Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?',
                    options: [
                        'Priority Queue',
                        'Circular Queue',
                        'Stack',
                        'Doubly Linked List'
                    ],
                    correctIndex: 2
                },
                {
                    category: 'Web Security',
                    prompt: 'What is the primary purpose of HTTPS with TLS encryption during online assessments?',
                    options: [
                        'Increasing client-side CSS rendering speed',
                        'Compressing local browser storage files',
                        'Ensuring confidentiality and integrity of data in transit',
                        'Automatically grading multiple-choice submissions'
                    ],
                    correctIndex: 2
                },
                {
                    category: 'Databases',
                    prompt: 'In relational databases, which property guarantees that all operations in a transaction succeed or none take effect?',
                    options: [
                        'Atomicity',
                        'Normalization',
                        'Indexing',
                        'Replication'
                    ],
                    correctIndex: 0
                },
                {
                    category: 'Networks',
                    prompt: 'Which HTTP status code indicates that a requested resource was successfully created on the server?',
                    options: [
                        '200 OK',
                        '201 Created',
                        '304 Not Modified',
                        '403 Forbidden'
                    ],
                    correctIndex: 1
                }
            ];

            let currentQuestionIdx = 0;
            let selectedAnswers = new Array(examQuestions.length).fill(null);
            let examSubmitted = false;
            let remainingSeconds = 15 * 60;
            let timerInterval = null;

            const questionNavigatorPills = document.getElementById('questionNavigatorPills');
            const questionCounterTitle = document.getElementById('questionCounterTitle');
            const questionCategoryBadge = document.getElementById('questionCategoryBadge');
            const questionPromptText = document.getElementById('questionPromptText');
            const choicesRadioContainer = document.getElementById('choicesRadioContainer');
            const prevQuestionBtn = document.getElementById('prevQuestionBtn');
            const nextQuestionBtn = document.getElementById('nextQuestionBtn');
            const examQuestionForm = document.getElementById('examQuestionForm');
            const examValidationBanner = document.getElementById('examValidationBanner');
            const answeredCountLabel = document.getElementById('answeredCountLabel');
            const progressPercentLabel = document.getElementById('progressPercentLabel');
            const examProgressBar = document.getElementById('examProgressBar');
            const examTimerPill = document.getElementById('examTimerPill');
            const examTimerText = document.getElementById('examTimerText');
            const activeQuestionContainer = document.getElementById('activeQuestionContainer');
            const examResultsContainer = document.getElementById('examResultsContainer');
            const retakeExamBtn = document.getElementById('retakeExamBtn');

            function formatTime(totalSeconds) {
                const mins = Math.floor(totalSeconds / 60);
                const secs = totalSeconds % 60;
                return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
            }

            function startExamTimer() {
                clearInterval(timerInterval);
                examTimerPill.classList.remove('warning');
                examTimerText.textContent = formatTime(remainingSeconds);

                timerInterval = setInterval(function () {
                    if (examSubmitted) {
                        clearInterval(timerInterval);
                        return;
                    }
                    remainingSeconds -= 1;
                    if (remainingSeconds <= 120) {
                        examTimerPill.classList.add('warning');
                    }
                    if (remainingSeconds <= 0) {
                        remainingSeconds = 0;
                        examTimerText.textContent = '00:00';
                        clearInterval(timerInterval);
                        gradeAndShowResults();
                        return;
                    }
                    examTimerText.textContent = formatTime(remainingSeconds);
                }, 1000);
            }

            function updateProgressUI() {
                const answeredTotal = selectedAnswers.filter(function (val) {
                    return val !== null;
                }).length;
                const percent = Math.round((answeredTotal / examQuestions.length) * 100);
                answeredCountLabel.textContent = answeredTotal + ' of ' + examQuestions.length + ' Answered';
                progressPercentLabel.textContent = percent + '% Complete';
                examProgressBar.style.width = percent + '%';
            }

            function renderNavigatorPills() {
                questionNavigatorPills.innerHTML = '';
                examQuestions.forEach(function (_, idx) {
                    const pill = document.createElement('button');
                    pill.type = 'button';
                    pill.className = 'question-nav-pill';
                    if (selectedAnswers[idx] !== null) {
                        pill.classList.add('answered');
                    }
                    if (idx === currentQuestionIdx) {
                        pill.classList.add('active');
                    }
                    pill.textContent = idx + 1;
                    pill.setAttribute('aria-label', 'Go to question ' + (idx + 1));
                    pill.addEventListener('click', function () {
                        currentQuestionIdx = idx;
                        examValidationBanner.classList.add('d-none');
                        renderCurrentQuestion();
                    });
                    questionNavigatorPills.appendChild(pill);
                });
            }

            function renderCurrentQuestion() {
                const q = examQuestions[currentQuestionIdx];
                const letters = ['A', 'B', 'C', 'D'];

                questionCounterTitle.textContent = 'Question ' + (currentQuestionIdx + 1) + ' of ' + examQuestions.length;
                questionCategoryBadge.textContent = q.category;
                questionPromptText.textContent = q.prompt;
                choicesRadioContainer.innerHTML = '';

                q.options.forEach(function (optionText, optIdx) {
                    const optionId = 'q' + currentQuestionIdx + '_opt' + optIdx;
                    const isChecked = selectedAnswers[currentQuestionIdx] === optIdx;

                    const label = document.createElement('label');
                    label.className = 'choice-option-card' + (isChecked ? ' selected' : '');
                    label.setAttribute('for', optionId);

                    const radio = document.createElement('input');
                    radio.type = 'radio';
                    radio.name = 'examQuestionChoice';
                    radio.id = optionId;
                    radio.value = optIdx;
                    radio.className = 'choice-radio-input';
                    radio.checked = isChecked;

                    const badge = document.createElement('span');
                    badge.className = 'choice-letter-badge';
                    badge.textContent = letters[optIdx];

                    const textSpan = document.createElement('span');
                    textSpan.className = 'fw-medium text-white';
                    textSpan.textContent = optionText;

                    radio.addEventListener('change', function () {
                        selectedAnswers[currentQuestionIdx] = optIdx;
                        examValidationBanner.classList.add('d-none');
                        const allCards = choicesRadioContainer.querySelectorAll('.choice-option-card');
                        allCards.forEach(function (card) {
                            card.classList.remove('selected');
                        });
                        label.classList.add('selected');
                        renderNavigatorPills();
                        updateProgressUI();
                    });

                    label.appendChild(radio);
                    label.appendChild(badge);
                    label.appendChild(textSpan);
                    choicesRadioContainer.appendChild(label);
                });

                prevQuestionBtn.disabled = currentQuestionIdx === 0;
                prevQuestionBtn.style.opacity = currentQuestionIdx === 0 ? '0.5' : '1';
                nextQuestionBtn.style.display = currentQuestionIdx === examQuestions.length - 1 ? 'none' : 'inline-flex';

                renderNavigatorPills();
                updateProgressUI();
            }

            function gradeAndShowResults() {
                examSubmitted = true;
                clearInterval(timerInterval);

                let correctCount = 0;
                const letters = ['A', 'B', 'C', 'D'];
                const reviewList = document.getElementById('resultsReviewList');
                reviewList.innerHTML = '';

                examQuestions.forEach(function (q, idx) {
                    const userChoice = selectedAnswers[idx];
                    const isCorrect = userChoice === q.correctIndex;
                    if (isCorrect) {
                        correctCount += 1;
                    }

                    const card = document.createElement('div');
                    card.className = 'review-item-card';

                    const headerRow = document.createElement('div');
                    headerRow.className = 'd-flex align-items-center justify-content-between gap-2 mb-2';

                    const qTitle = document.createElement('span');
                    qTitle.className = 'fw-bold small';
                    qTitle.style.color = '#c084fc';
                    qTitle.textContent = 'Question ' + (idx + 1) + ' • ' + q.category;

                    const statusBadge = document.createElement('span');
                    statusBadge.className = 'badge rounded-pill px-3 py-1';
                    if (isCorrect) {
                        statusBadge.style.background = 'rgba(34, 197, 94, 0.2)';
                        statusBadge.style.border = '1px solid rgba(74, 222, 128, 0.45)';
                        statusBadge.style.color = '#86efac';
                        statusBadge.textContent = 'Correct (+20 pts)';
                    } else {
                        statusBadge.style.background = 'rgba(244, 63, 94, 0.2)';
                        statusBadge.style.border = '1px solid rgba(251, 113, 133, 0.45)';
                        statusBadge.style.color = '#fda4af';
                        statusBadge.textContent = userChoice === null ? 'Unanswered (0 pts)' : 'Incorrect (0 pts)';
                    }

                    headerRow.appendChild(qTitle);
                    headerRow.appendChild(statusBadge);

                    const promptP = document.createElement('p');
                    promptP.className = 'fw-semibold text-white mb-2';
                    promptP.textContent = q.prompt;

                    const answerSummary = document.createElement('div');
                    answerSummary.className = 'small';
                    answerSummary.style.color = 'var(--text-muted)';

                    const selectedText = userChoice !== null
                        ? letters[userChoice] + '. ' + q.options[userChoice]
                        : 'No option selected';
                    const correctText = letters[q.correctIndex] + '. ' + q.options[q.correctIndex];

                    answerSummary.innerHTML = '<div>Your Answer: <span class="text-white">' + selectedText + '</span></div>' +
                        '<div>Correct Answer: <span style="color: #c084fc;">' + correctText + '</span></div>';

                    card.appendChild(headerRow);
                    card.appendChild(promptP);
                    card.appendChild(answerSummary);
                    reviewList.appendChild(card);
                });

                const scorePercent = Math.round((correctCount / examQuestions.length) * 100);
                document.getElementById('finalScorePercent').textContent = scorePercent + '%';
                document.getElementById('finalScoreFraction').textContent = correctCount + ' / ' + examQuestions.length + ' Correct';

                const headlineEl = document.getElementById('resultHeadline');
                if (scorePercent >= 80) {
                    headlineEl.textContent = 'Outstanding Performance!';
                } else if (scorePercent >= 60) {
                    headlineEl.textContent = 'Solid Effort! Keep Practicing';
                } else {
                    headlineEl.textContent = 'Assessment Submitted — Review & Retry';
                }

                activeQuestionContainer.style.display = 'none';
                examResultsContainer.style.display = 'block';
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            function resetExamSession() {
                currentQuestionIdx = 0;
                selectedAnswers = new Array(examQuestions.length).fill(null);
                examSubmitted = false;
                remainingSeconds = 15 * 60;
                examValidationBanner.classList.add('d-none');
                examResultsContainer.style.display = 'none';
                activeQuestionContainer.style.display = 'block';
                renderCurrentQuestion();
                startExamTimer();
            }

            function switchAppView(targetView, navKey) {
                navLinks.forEach(function (link) {
                    link.classList.remove('active');
                    if (navKey && link.getAttribute('data-nav-key') === navKey) {
                        link.classList.add('active');
                    }
                });

                if (targetView === 'exam') {
                    welcomeView.style.display = 'none';
                    examView.style.display = 'block';
                    if (!examSubmitted && !timerInterval) {
                        renderCurrentQuestion();
                        startExamTimer();
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    examView.style.display = 'none';
                    welcomeView.style.display = 'block';
                }
            }

            viewSwitchers.forEach(function (el) {
                el.addEventListener('click', function (e) {
                    const targetView = el.getAttribute('data-target-view');
                    const navKey = el.getAttribute('data-nav-key') || 'home';
                    const href = el.getAttribute('href');

                    if (targetView === 'exam') {
                        e.preventDefault();
                        switchAppView('exam', 'exam');
                    } else if (targetView === 'welcome') {
                        switchAppView('welcome', navKey);
                        if (href && href.startsWith('#') && href.length > 1) {
                            const sectionTarget = document.querySelector(href);
                            if (sectionTarget) {
                                e.preventDefault();
                                sectionTarget.scrollIntoView({ behavior: 'smooth' });
                            }
                        }
                    }
                });
            });

            if (prevQuestionBtn) {
                prevQuestionBtn.addEventListener('click', function () {
                    if (currentQuestionIdx > 0) {
                        currentQuestionIdx -= 1;
                        examValidationBanner.classList.add('d-none');
                        renderCurrentQuestion();
                    }
                });
            }

            if (nextQuestionBtn) {
                nextQuestionBtn.addEventListener('click', function () {
                    if (currentQuestionIdx < examQuestions.length - 1) {
                        currentQuestionIdx += 1;
                        examValidationBanner.classList.add('d-none');
                        renderCurrentQuestion();
                    }
                });
            }

            if (examQuestionForm) {
                examQuestionForm.addEventListener('submit', function (e) {
                    e.preventDefault();
                    const firstUnanswered = selectedAnswers.findIndex(function (val) {
                        return val === null;
                    });
                    if (firstUnanswered !== -1 && examValidationBanner.classList.contains('d-none')) {
                        examValidationBanner.textContent = 'You have unanswered questions (starting at Question ' + (firstUnanswered + 1) + '). Click Submit Exam again to finish anyway, or select an option.';
                        examValidationBanner.classList.remove('d-none');
                        return;
                    }
                    gradeAndShowResults();
                });
            }

            if (retakeExamBtn) {
                retakeExamBtn.addEventListener('click', function () {
                    resetExamSession();
                });
            }

            renderCurrentQuestion();

            if (yearEl) {
                yearEl.textContent = new Date().getFullYear();
            }

            window.addEventListener('scroll', function () {
                if (window.scrollY > 30) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            });

            if (mobileSidebarEl) {
                const bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(mobileSidebarEl);
                mobileNavItems.forEach(function (link) {
                    link.addEventListener('click', function () {
                        bsOffcanvas.hide();
                    });
                });
            }

            if (authModal) {
                authModal.addEventListener('show.bs.modal', function (event) {
                    const triggerBtn = event.relatedTarget;
                    const mode = triggerBtn ? triggerBtn.getAttribute('data-auth-mode') : 'login';
                    const titleEl = document.getElementById('authModalLabel');
                    const subtitleEl = document.getElementById('authModalSubtitle');
                    const nameGroup = document.getElementById('fullNameGroup');
                    const submitBtn = document.getElementById('authSubmitBtn');

                    authFeedback.classList.add('d-none');
                    authForm.reset();

                    if (mode === 'signup') {
                        titleEl.textContent = 'Create Your Examly Account';
                        subtitleEl.textContent = 'Start taking practice tests and scheduled exams in seconds.';
                        nameGroup.style.display = 'block';
                        submitBtn.textContent = 'Create Free Account';
                    } else {
                        titleEl.textContent = 'Welcome Back to Examly';
                        subtitleEl.textContent = 'Sign in to access your scheduled exams and study dashboard.';
                        nameGroup.style.display = 'none';
                        submitBtn.textContent = 'Log In to Portal';
                    }
                });
            }

            if (authForm) {
                authForm.addEventListener('submit', function (e) {
                    e.preventDefault();
                    const emailVal = document.getElementById('studentEmail').value.trim();
                    authFeedback.textContent = 'Authenticated as ' + emailVal + '. Launching your Examly assessment...';
                    authFeedback.classList.remove('d-none');
                    setTimeout(function () {
                        const modalInstance = bootstrap.Modal.getInstance(authModal);
                        if (modalInstance) {
                            modalInstance.hide();
                        }
                        switchAppView('exam', 'exam');
                    }, 900);
                });
            }
        });