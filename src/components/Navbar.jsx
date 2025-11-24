import React, {useState, useRef, useEffect} from 'react'
import Button from "./Button.jsx";
import {TiLocationArrow} from "react-icons/ti";
import {useWindowScroll} from "react-use";
import gsap from "gsap";

const navItems = ['Nexus', 'Vault', 'Prologue', 'About', 'Contact'];
const Navbar = () => {
    const navContainerRef = useRef(null);
    const audioElementRef = useRef(null);
    const rafRef = useRef(null);

    const FADE_DURATION = 500; // milliseconds

    const [isAudioPlaying, setIsAudioPlaying] = useState(false)
    const [isIndicatorActive, setIsIndicatorActive] = useState(false)
    const [lastScrollY, setLastScrollY] = useState(0)
    const [isNavVisible, setIsNavVisible] = useState(true)

    const {y: currentScrollY} = useWindowScroll();

    const toggleAudioIndicator = () => {
        setIsAudioPlaying((prev) => !prev);
        setIsIndicatorActive((prev) => !prev);
    }

    useEffect(() => {
        if (currentScrollY === 0) {
            setIsNavVisible(true)
            navContainerRef.current.classList.remove('floating-nav')
        } else if (currentScrollY > lastScrollY) {
            // Scrolling down
            setIsNavVisible(false)
            navContainerRef.current.classList.add('floating-nav')
        } else if (currentScrollY < lastScrollY) {
            setIsNavVisible(true)
            navContainerRef.current.classList.add('floating-nav')
        }

        setLastScrollY(currentScrollY)
    }, [currentScrollY, lastScrollY]);

    useEffect(() => {
        gsap.to(navContainerRef.current, {
            y: isNavVisible ? 0 : -100,
            opacity: isNavVisible ? 1 : 0,
            duration: 0.2,
        })
    }, [isNavVisible])

    useEffect(() => {
        const audio = audioElementRef.current;
        if (!audio) return;

        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }

        const clamp = (v) => Math.max(0, Math.min(1, v));
        const startVolume = audio.volume;
        const targetVolume = isAudioPlaying ? 1 : 0;
        const diff = targetVolume - startVolume;
        if (diff === 0) {
            if (targetVolume === 0) {
                audio.pause();
            }
            return;
        }

        let startTime = null;
        if (isAudioPlaying && audio.paused) {
            audio.volume = clamp(startVolume);
            const playPromise = audio.play();
            void playPromise;
        }

        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / FADE_DURATION, 1);
            audio.volume = clamp(startVolume + diff * progress);

            if (progress < 1) {
                rafRef.current = requestAnimationFrame(step);
            } else {
                rafRef.current = null;
                if (targetVolume === 0) {
                    audio.pause();
                    audio.currentTime = 0;
                }
            }
        };

        rafRef.current = requestAnimationFrame(step);

        return () => {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
                rafRef.current = null;
            }
        };
    }, [isAudioPlaying]);

    useEffect(() => {
        const audio = audioElementRef.current;
        if (!audio) return;
        audio.volume = 0;
    }, []);

    return (
        <div className="fixed inset-x-0 top-4 z-50 h-16 border-none transition-all duration-700 sm:inset-x-6"
             ref={navContainerRef}>
            <header className={'absolute top-1/2 w-full -translate-y-1/2'}>
                <nav className={'flex size-full items-center justify-between p-4'}>
                    <div className={'flex items-center gap-7'}>
                        <img src="/img/logo.png" alt="logo" className="w-10"/>
                        <Button
                            id={'product-button'}
                            title={'Products'}
                            rightIcon={<TiLocationArrow/>}
                            containerClass={'bg-blue-50 md:flex hidden items-center justify-center gap-1 !px-5 !py-2 bg-gray-100 font-robert-regular'}
                        />
                    </div>
                    <div className={'flex h-full items-center'}>
                        <div className="hidden md:block">
                            {navItems.map((item) => (
                                <a key={item} href={`#${item.toLowerCase()}`} className={'nav-hover-btn'}>{item}</a>
                            ))}
                        </div>
                        <button className={'ml-10 flex items-center space-x-0.5 size-6'} onClick={toggleAudioIndicator}>
                            <audio src="/audio/loop.mp3" ref={audioElementRef} className={'hidden'} loop/>
                            {[1, 2, 3, 4, 5].map((bar) => (
                                <div key={bar} className={`indicator-line ${isIndicatorActive ? 'active' : ''}`}
                                     style={{animationDelay: `${bar * 0.1}s`}}/>
                            ))}
                        </button>
                    </div>
                </nav>
            </header>
        </div>
    )
}
export default Navbar
