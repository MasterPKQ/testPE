import { useEffect, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";


export default function FloatingCard() {
    const imgRef = useRef(null);

    useEffect(() => {
        gsap.to(imgRef.current, {
            y: -20,
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: "power1.inOut",
        });
    }, []);

    return (
        <div className="relative flex justify-center items-center">
            {/* Ánh sáng tỏa sau CV */}
            <div className="absolute inset-0 flex justify-center items-center z-0">
                <div className="w-80 h-80 bg-purple-500/25 blur-[120px] rounded-full"></div>
            </div>

            {/* Hình CV */}
            <div
                ref={imgRef}
                className="relative z-10 flex justify-center items-center"
            >
                <Image
                    src="/images/resume-3d.png"
                    alt="Floating"
                    width={250}
                    height={250}
                    style={{ objectFit: "contain", transform: "rotate(8deg)" }}
                    className="transition-transform duration-500 hover:scale-105 hover:rotate-[12deg]"
                />

                {/* Bóng phản chiếu 2 lớp */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-[-18px]">
                    {/* Lớp ngoài (tỏa sáng rộng) */}
                    <div className="w-64 h-12 bg-purple-500/20 dark:bg-white/30 rounded-full blur-[80px]"></div>
                    {/* Lớp trong (bóng đậm hơn, nhỏ hơn) */}
                    <div className="absolute left-1/2 -translate-x-1/2 w-40 h-6 bg-black/40 dark:bg-white/40 rounded-full blur-[30px]"></div>
                </div>
            </div>
        </div>
    );
}
