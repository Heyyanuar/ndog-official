(function () {
    // Daftar video TikTok resmi @ndog_segondog.ubaya
    // Untuk menambah/mengganti video, cukup paste URL video TikTok di bawah ini:
    const TIKTOK_VIDEO_URLS = [
        "https://www.tiktok.com/@ndog_segondog.ubaya/video/7711669914653773057",
        "https://www.tiktok.com/@ndog_segondog.ubaya/video/7724727824975711509",
        "https://www.tiktok.com/@ndog_segondog.ubaya/video/7723165003146120469",
        "https://www.tiktok.com/@ndog_segondog.ubaya/video/7722810680943955220",
        "https://www.tiktok.com/@ndog_segondog.ubaya/video/7716045724831567105"
    ];

    function extractVideoId(url) {
        const match = url.match(/\/video\/(\d+)/);
        return match ? match[1] : null;
    }

    function renderTikTokFeed() {
        const container = document.getElementById("tiktok-feed-container");
        if (!container) return;

        const seen = new Set();
        const cards = [];

        TIKTOK_VIDEO_URLS.forEach((rawUrl) => {
            const id = extractVideoId(rawUrl);
            if (!id || seen.has(id)) return;
            seen.add(id);
            const cleanUrl = `https://www.tiktok.com/@ndog_segondog.ubaya/video/${id}`;

            cards.push(`
                <div class="snap-start shrink-0 w-[325px] bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden p-2">
                    <blockquote class="tiktok-embed" cite="${cleanUrl}" data-video-id="${id}" style="max-width: 325px; min-width: 300px; margin: 0;">
                        <section>
                            <a target="_blank" rel="noopener noreferrer" title="@ndog_segondog.ubaya" href="https://www.tiktok.com/@ndog_segondog.ubaya?refer=embed">@ndog_segondog.ubaya</a>
                        </section>
                    </blockquote>
                </div>
            `);
        });

        container.innerHTML = cards.join("");
    }

    let embedScriptLoaded = false;
    function loadTikTokEmbedScript() {
        if (embedScriptLoaded) return;
        embedScriptLoaded = true;
        const script = document.createElement("script");
        script.src = "https://www.tiktok.com/embed.js";
        script.async = true;
        document.body.appendChild(script);
    }

    function init() {
        const section = document.getElementById("tiktok-reels-feed");
        if (!section) return;
        renderTikTokFeed();

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    loadTikTokEmbedScript();
                    observer.disconnect();
                }
            }, { rootMargin: "400px 0px" });
            observer.observe(section);
        } else {
            loadTikTokEmbedScript();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
