/**
 * Expertise Scroll Animation
 * Cinematic scroll experience inspired by lusion.co/about
 * Uses GSAP, ScrollTrigger, and Lenis for smooth inertia scrolling
 */

// Import required libraries
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

/**
 * Initialize the expertise scroll section
 */
export function initExpertiseScroll() {
    // Check if the expertise section exists
    const expertiseSection = document.querySelector('.expertise-section');
    if (!expertiseSection) {
        console.log('Expertise section not found, skipping animation');
        return;
    }

    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        smoothTouch: false,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false
    });

    // Update GSAP ticker with Lenis
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Update ScrollTrigger on scroll
    lenis.on('scroll', ScrollTrigger.update);

    // Add Lenis to GSAP ticker
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    // Remove default ScrollTrigger ticker to avoid conflicts
    gsap.ticker.remove(ScrollTrigger.update);

    // Setup animation timeline
    const container = expertiseSection.querySelector('.expertise-container');
    const cards = expertiseSection.querySelectorAll('.expertise-card');
    const heading = expertiseSection.querySelector('.expertise-heading');

    // Create main timeline
    const tl = gsap.timeline({
        defaults: {
            ease: 'power2.out'
        }
    });

    // Animate heading
    if (heading) {
        tl.fromTo(heading, 
            { opacity: 0, y: 50 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 1.5,
                ease: 'power3.out'
            },
            0
        );
    }

    // Animate cards with stagger and depth effect
    cards.forEach((card, index) => {
        const depthFactor = 1 + (index * 0.1); // Create depth illusion
        const staggerDelay = index * 0.15;
        
        tl.fromTo(card,
            { 
                opacity: 0, 
                y: 100 * depthFactor,
                scale: 0.9,
                rotationX: 10,
                rotationY: index % 2 === 0 ? 5 : -5
            },
            {
                opacity: 1,
                y: 0,
                scale: 1,
                rotationX: 0,
                rotationY: 0,
                duration: 1.5,
                ease: 'back.out(1.7)',
                delay: staggerDelay
            },
            0.5
        );

        // Add individual card interactions
        setupCardInteraction(card, index);
    });

    // Setup ScrollTrigger for pinned section
    ScrollTrigger.create({
        trigger: expertiseSection,
        start: 'top top',
        end: () => `+=${container.offsetHeight * 1.5}`,
        pin: true,
        pinSpacing: true,
        animation: tl,
        scrub: 1.5,
        invalidateOnRefresh: true,
        markers: false // Set to true for debugging
    });

    // Setup parallax layers
    setupParallaxLayers(expertiseSection);

    // Handle window resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 100);
    });

    console.log('Expertise scroll animation initialized');
}

/**
 * Setup individual card interactions
 */
function setupCardInteraction(card, index) {
    const content = card.querySelector('.card-content');
    const overlay = card.querySelector('.card-overlay');
    
    // Mouse enter effect
    card.addEventListener('mouseenter', () => {
        gsap.to(card, {
            scale: 1.05,
            y: -20,
            rotationX: 2,
            rotationY: 0,
            duration: 0.6,
            ease: 'power2.out'
        });

        if (content) {
            gsap.to(content, {
                y: -10,
                duration: 0.6,
                ease: 'power2.out'
            });
        }

        if (overlay) {
            gsap.to(overlay, {
                opacity: 0.1,
                duration: 0.6,
                ease: 'power2.out'
            });
        }
    });

    // Mouse leave effect
    card.addEventListener('mouseleave', () => {
        gsap.to(card, {
            scale: 1,
            y: 0,
            rotationX: 0,
            rotationY: 0,
            duration: 0.6,
            ease: 'power2.out'
        });

        if (content) {
            gsap.to(content, {
                y: 0,
                duration: 0.6,
                ease: 'power2.out'
            });
        }

        if (overlay) {
            gsap.to(overlay, {
                opacity: 0,
                duration: 0.6,
                ease: 'power2.out'
            });
        }
    });
}

/**
 * Setup parallax background layers
 */
function setupParallaxLayers(section) {
    const layers = section.querySelectorAll('.parallax-layer');
    
    layers.forEach((layer, index) => {
        const speed = 0.1 + (index * 0.05);
        
        gsap.to(layer, {
            y: () => window.innerHeight * speed,
            scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true
            }
        });
    });
}

/**
 * Initialize on DOMContentLoaded
 */
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initExpertiseScroll();
        });
    } else {
        initExpertiseScroll();
    }
}