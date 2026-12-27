// Homepage demo: switch off a part of the URL shortener and see what happens.
// The outcomes follow the rules in https://github.com/hhaaon/URL-Shortener.
{
    // Each step is [what it does, state]. States: used, idle or down.
    // Each result is [title, detail, kind]. Kinds: ok, refused or broken.
    const refused = {
        redis: ["Down, so it can't count requests", "down"],
        postgres: ["Never asked", "idle"],
        result: ["Refused on purpose", "Or an outage would let everyone in", "refused"],
    };

    const OUTCOMES = {
        open: {
            "both up": {
                redis: ["Has a recent copy", "used"],
                postgres: ["Not needed", "idle"],
                result: ["The link opens", "Straight from memory", "ok"],
            },
            "redis down": {
                redis: ["Down, so skip it", "down"],
                postgres: ["Finds the link", "used"],
                result: ["The link still opens", "Just a little slower", "ok"],
            },
            "postgres down": {
                redis: ["Has a recent copy", "used"],
                postgres: ["Down, but not needed", "down"],
                result: ["Recent links still open", "Others fail until it is back", "ok"],
            },
            "both down": {
                redis: ["Down, so skip it", "down"],
                postgres: ["Down too", "down"],
                result: ["The link fails", "There is nowhere left to look", "broken"],
            },
        },
        create: {
            "both up": {
                redis: ["Under the limit", "used"],
                postgres: ["Saves the link", "used"],
                result: ["The link is created", "And ready to share", "ok"],
            },
            "redis down": refused,
            "postgres down": {
                redis: ["Under the limit", "used"],
                postgres: ["Down, so it can't save", "down"],
                result: ["Creating fails", "The visitor gets an error", "broken"],
            },
            "both down": refused,
        },
    };

    const demo = document.getElementById("outage");
    const switches = {
        redis: demo.querySelector("#switch-redis"),
        postgres: demo.querySelector("#switch-postgres"),
    };

    const isUp = (part) => switches[part].getAttribute("aria-checked") === "true";

    function currentSituation() {
        if (isUp("redis")) return isUp("postgres") ? "both up" : "postgres down";
        return isUp("postgres") ? "redis down" : "both down";
    }

    // Shows what happens now, and plays it again where it differs from before.
    function update(before) {
        const situation = currentSituation();

        for (const [request, outcomes] of Object.entries(OUTCOMES)) {
            const lane = demo.querySelector(`[data-request="${request}"]`);
            const { redis, postgres, result } = outcomes[situation];

            if (outcomes[before] !== outcomes[situation]) play(lane);

            for (const [part, [text, state]] of Object.entries({ redis, postgres })) {
                const step = lane.querySelector(`[data-part="${part}"]`);
                step.dataset.state = state;
                step.querySelector(".step-text").textContent = text;
            }

            const [title, detail, kind] = result;
            const box = lane.querySelector(".result");
            box.dataset.kind = kind;
            box.querySelector("strong").textContent = title;
            box.querySelector("span").textContent = detail;
        }
    }

    // The request travels along its lane: a line grows, then the next box appears.
    function play(lane) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        lane.querySelectorAll(".step, .result").forEach((box, index) => {
            const timing = {
                delay: index * 260,
                duration: 260,
                easing: "ease-out",
                fill: "backwards",
            };

            box.animate({ opacity: [0, 1] }, timing);
            box.animate(
                { clipPath: ["inset(0 100% 100% 0)", "inset(0)"] },
                { ...timing, pseudoElement: "::before" },
            );
        });
    }

    for (const [part, button] of Object.entries(switches)) {
        button.disabled = false;

        button.addEventListener("click", () => {
            const before = currentSituation();
            const nowUp = !isUp(part);
            button.setAttribute("aria-checked", String(nowUp));
            button.querySelector(".switch-state").textContent = nowUp ? "Running" : "Down";
            update(before);
        });
    }
}
