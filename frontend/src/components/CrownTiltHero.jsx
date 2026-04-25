import React, { useEffect, useRef, useState } from "react";

export default function CrownManHero() {
    const ref = useRef(null);

    const [state, setState] = useState({
        rotateX: 0,
        rotateY: 0,
        crownY: 0,
        crownRotate: 0,
        glowX: 50,
        glowY: 50,
    });

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const move = (e) => {
            const rect = el.getBoundingClientRect();

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const px = x / rect.width;
            const py = y / rect.height;

            const rotateY = (px - 0.5) * 18;
            const rotateX = (0.5 - py) * 18;

            const crownY = -(py * 55);
            const crownRotate = (px - 0.5) * 30;

            setState({
                rotateX,
                rotateY,
                crownY,
                crownRotate,
                glowX: px * 100,
                glowY: py * 100,
            });
        };

        const leave = () => {
            setState({
                rotateX: 0,
                rotateY: 0,
                crownY: 0,
                crownRotate: 0,
                glowX: 50,
                glowY: 50,
            });
        };

        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", leave);

        return () => {
            el.removeEventListener("mousemove", move);
            el.removeEventListener("mouseleave", leave);
        };
    }, []);

    return (
        <div
            ref={ref}
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 5,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                pointerEvents: "auto",
            }}
        >
            {/* glow effect */}
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    background: `radial-gradient(circle at ${state.glowX}% ${state.glowY}%, rgba(245,197,24,0.18), transparent 60%)`,
                    pointerEvents: "none",
                    transition: "0.06s",
                }}
            />

            {/* 3D image container */}
            <div style={{ width: 420, height: 540, perspective: "1400px" }}>
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        transformStyle: "preserve-3d",
                        transform: `rotateX(${state.rotateX}deg) rotateY(${state.rotateY}deg)`,
                        transition: "0.08s",
                        borderRadius: 26,
                        overflow: "hidden",
                        position: "relative",
                        border: "1px solid rgba(255,255,255,0.06)",
                        boxShadow: "0px 30px 120px rgba(0,0,0,0.95)",
                        background: "rgba(0,0,0,0.6)",
                        backdropFilter: "blur(12px)",
                    }}
                >
                    {/* base man image */}
                    <img
                        src="/images/crown-man.jpg"
                        alt="KRØWNK Crown Man"
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            filter: "contrast(1.15) brightness(0.85)",
                        }}
                    />

                    {/* crown overlay */}
                    <div
                        style={{
                            position: "absolute",
                            top: 70,
                            left: "50%",
                            width: 240,
                            height: 150,
                            backgroundImage: "url('/images/crown.png')",
                            backgroundSize: "contain",
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "center",
                            transform: `translateX(-50%) translateY(${state.crownY}px) rotate(${state.crownRotate}deg)`,
                            transition: "0.08s",
                            transformOrigin: "center bottom",
                            filter: "drop-shadow(0px 18px 30px rgba(0,0,0,0.95))",
                            pointerEvents: "none",
                        }}
                    />

                    {/* vignette */}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background:
                                "radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.9) 100%)",
                            pointerEvents: "none",
                        }}
                    />
                </div>
            </div>
        </div>
    );
}