"use client";
import React from "react";
import LiquidEther from "@/components/LiquidEther";
import TextType from "@/components/TextType";
import FloatingCard from "@/components/floating-card";


export default function Home() {

    return (
        <div className="relative w-screen h-screen ">
            <div className="relative inset-0 w-full h-full z-2" >
                <LiquidEther
                    colors={[ '#5227FF', '#FF9FFC', '#B19EEF' ]}
                    mouseForce={20}
                    cursorSize={100}
                    isViscous={false}
                    viscous={30}
                    iterationsViscous={32}
                    iterationsPoisson={32}
                    resolution={0.5}
                    isBounce={false}
                    autoDemo={true}
                    autoSpeed={0.5}
                    autoIntensity={2.2}
                    takeoverDuration={0.25}
                    autoResumeDelay={3000}
                    autoRampDuration={0.6}
                />
            </div>

            <div className="absolute inset-x-0 bottom-1/3 flex left-1/12">
                <TextType
                    text={["Prepare your jobs", "with create resume", "or using AI"]}
                    typingSpeed={75}
                    pauseDuration={1500}
                    showCursor={true}
                    cursorCharacter="|"
                    className="
                        text-5xl font-extrabold
                        bg-gradient-to-r from-gray-900 via-purple-700 to-purple-500
                        dark:from-white dark:via-purple-300 dark:to-purple-600
                        bg-clip-text text-transparent
                      "
                />
            </div>

            <div className="absolute inset-x-0 bottom-1/3 flex justify-end right-1/12">
                <FloatingCard/>
            </div>

        </div>
    );
}
