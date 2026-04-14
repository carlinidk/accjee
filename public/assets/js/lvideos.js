
(function () {
    const videos = Array.from(document.querySelectorAll('video.js-lazy-video'));
    if (!videos.length) return;

    const loadedVideos = new Set();

    function loadVideo(video) {
        if (!video || video.dataset.loaded === '1') return;

        const src = video.dataset.src;
        if (!src) return;

        video.dataset.loaded = '1';
        video.src = src;
        video.preload = 'metadata';
        video.load();

        loadedVideos.add(video);

        console.log('Loading video:', src.split('/').pop());
    }

    function playVideo(video) {
        if (!video || video.dataset.loaded !== '1') return;

        const playPromise = video.play();
        if (playPromise) {
            playPromise.catch(err => {
                console.log('Video autoplay prevented:', err.message);
            });
        }
    }

    function pauseVideo(video) {
        if (!video || video.dataset.loaded !== '1') return;
        try {
            video.pause();
        } catch (e) {
            console.warn('Error pausing video:', e);
        }
    }

    if (!('IntersectionObserver' in window)) {
        videos.forEach(v => {
            loadVideo(v);
            if (v.dataset.autoplay === 'true') {
                playVideo(v);
            }
        });
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            const isVisible = entry.isIntersecting && entry.intersectionRatio > 0.01;

            if (isVisible) {
                if (video.dataset.loaded !== '1') {
                    loadVideo(video);
                }

                if (video.dataset.loaded === '1' && video.dataset.autoplay === 'true') {
                    setTimeout(() => playVideo(video), 100);
                }
            } else {
                if (video.dataset.loaded === '1') {
                    pauseVideo(video);
                }
            }
        });
    }, {
        root: null,
        rootMargin: '300px 0px 300px 0px',
        threshold: [0, 0.01, 0.1, 0.5, 1]
    });

    videos.forEach(v => observer.observe(v));

})();