// Scroll to top on page refresh
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

// Force scroll to top on page load/refresh
window.addEventListener('beforeunload', function() {
    window.scrollTo(0, 0);
});

// Also ensure we start at the top when the page loads
window.addEventListener('load', function() {
    setTimeout(function() {
        window.scrollTo(0, 0);
    }, 100);
});

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    // Reviews slider functionality
    const reviewSlider = document.querySelector('.reviews-slider');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const reviewDots = document.querySelectorAll('.review-dot');
    const reviewCards = document.querySelectorAll('.review-card');
    
    let currentIndex = 0;
    let cardWidth = reviewCards[0].offsetWidth + parseFloat(getComputedStyle(reviewCards[0]).marginRight) + 32; // 32 is for the gap
    
    // Initialize slider
    function updateSlider() {
        // Calculate visible cards based on container width
        const sliderWidth = reviewSlider.parentElement.offsetWidth;
        const visibleCards = Math.floor(sliderWidth / cardWidth);
        const maxIndex = Math.max(0, reviewCards.length - visibleCards);
        
        // Prevent going out of bounds
        if (currentIndex > maxIndex) currentIndex = maxIndex;
        if (currentIndex < 0) currentIndex = 0;
        
        // Move slider
        reviewSlider.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
        
        // Update dots - show dots for all possible positions
        reviewDots.forEach((dot, index) => {
            if (index <= maxIndex) {
                dot.style.display = 'block';
                dot.classList.toggle('active', index === currentIndex);
            } else {
                dot.style.display = 'none';
            }
        });
        
        // Show/hide navigation buttons
        prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '0.7';
        prevBtn.style.pointerEvents = currentIndex === 0 ? 'none' : 'auto';
        nextBtn.style.opacity = currentIndex >= maxIndex ? '0.3' : '0.7';
        nextBtn.style.pointerEvents = currentIndex >= maxIndex ? 'none' : 'auto';
    }
    
    // Navigation button click handlers
    prevBtn.addEventListener('click', () => {
        currentIndex--;
        updateSlider();
    });
    
    nextBtn.addEventListener('click', () => {
        currentIndex++;
        updateSlider();
    });
    
    // Dot click handlers
    reviewDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            const sliderWidth = reviewSlider.parentElement.offsetWidth;
            const visibleCards = Math.floor(sliderWidth / cardWidth);
            const maxIndex = Math.max(0, reviewCards.length - visibleCards);
            
            if (index <= maxIndex) {
                currentIndex = index;
                updateSlider();
            }
        });
    });
    
    // Update slider on window resize
    window.addEventListener('resize', () => {
        cardWidth = reviewCards[0].offsetWidth + parseFloat(getComputedStyle(reviewCards[0]).marginRight) + 32;
        updateSlider();
    });
    
    // Initialize slider
    setTimeout(updateSlider, 100); // Small delay to ensure elements are fully rendered

    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('nav');
    const navLinks = document.querySelectorAll('nav ul li a');
    
    // Toggle mobile menu
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        nav.classList.toggle('active');
    });
    
    // Service cards expand/collapse functionality
    const serviceMoreButtons = document.querySelectorAll('.service-more-btn');
    
    serviceMoreButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get the parent card and the service details element
            const serviceCard = this.closest('.service-card');
            const serviceDetails = serviceCard.querySelector('.service-details');
            
            // Toggle show class on the service details
            serviceDetails.classList.toggle('show');
            
            // Change button text
            if (serviceDetails.classList.contains('show')) {
                this.textContent = 'Less';
            } else {
                this.textContent = 'More';
            }
        });
    });
    
    // Close mobile menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            nav.classList.remove('active');
        });
    });

    // Parallax effect for hero section
    const hero = document.getElementById('hero');
    window.addEventListener('scroll', function() {
        const scrollPosition = window.scrollY;
        if (hero) {
            hero.style.backgroundPositionY = scrollPosition * 0.5 + 'px';
        }
    });

    // Add scrolled class to header when scrolling
    const header = document.getElementById('header');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId !== '#') {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const headerOffset = 80;
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Contact Section - Business Hours Status
    const updateBusinessStatus = () => {
        const dayHours = document.querySelectorAll('.day-hours');
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');
        
        if (!dayHours.length || !statusIndicator || !statusText) return;
        
        const now = new Date();
        const dayOfWeek = now.getDay(); // 0 is Sunday, 6 is Saturday
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        // Highlight current day
        dayHours.forEach(day => {
            day.classList.remove('current');
            if (parseInt(day.dataset.day) === dayOfWeek) {
                day.classList.add('current');
            }
        });
        
        // Check if we're within business hours
        let isOpen = false;
        
        if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Monday to Friday
            // 9:00 AM - 6:00 PM
            if ((currentHour > 9 || (currentHour === 9 && currentMinute >= 0)) && 
                (currentHour < 18 || (currentHour === 18 && currentMinute === 0))) {
                isOpen = true;
            }
        } else if (dayOfWeek === 6) { // Saturday
            // 9:00 AM - 4:00 PM
            if ((currentHour > 9 || (currentHour === 9 && currentMinute >= 0)) && 
                (currentHour < 16 || (currentHour === 16 && currentMinute === 0))) {
                isOpen = true;
            }
        }
        
        if (isOpen) {
            statusIndicator.classList.add('open');
            statusIndicator.classList.remove('closed');
            statusText.textContent = 'Open Now';
        } else {
            statusIndicator.classList.add('closed');
            statusIndicator.classList.remove('open');
            statusText.textContent = 'Closed Now';
        }
    };
    
    // Update business status immediately and then every minute
    updateBusinessStatus();
    setInterval(updateBusinessStatus, 60000);
    
    // Copy Address functionality
    const copyButtons = document.querySelectorAll('.copy-address');
    
    if (copyButtons.length > 0) {
        copyButtons.forEach(button => {
            button.addEventListener('click', function() {
                const address = this.getAttribute('data-address');
                navigator.clipboard.writeText(address).then(() => {
                    const originalText = this.innerHTML;
                    this.innerHTML = '<i class="fas fa-check"></i> Copied!';
                    
                    setTimeout(() => {
                        this.innerHTML = originalText;
                    }, 2000);
                }).catch(err => {
                    console.error('Could not copy address: ', err);
                });
            });
        });
    }
    
    // Initialize Google Maps
    const initMap = () => {
        const mapContainer = document.getElementById('garage-map');
        
        if (mapContainer) {
            // Remove skeleton loader
            const skeletonLoader = mapContainer.querySelector('.skeleton-loader');
            if (skeletonLoader) {
                skeletonLoader.remove();
            }
            
            // Create an iframe with Google Maps embed
            const mapIframe = document.createElement('iframe');
            mapIframe.width = '100%';
            mapIframe.height = '100%';
            mapIframe.style.border = '0';
            mapIframe.style.width = '100%';
            mapIframe.style.height = '100%';
            mapIframe.style.display = 'block';
            mapIframe.loading = 'lazy';
            mapIframe.referrerPolicy = 'no-referrer-when-downgrade';
            mapIframe.src = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d652.602412731222!2d151.21182712618932!3d-33.944378103883864!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b12b1559de5e001%3A0x31a650eb5027516d!2sHP%20Garage%20%7C%20Sydney%20Motorcycle%20Service%20%26%20Repairs!5e0!3m2!1sen!2smy!4v1756337765978!5m2!1sen!2smy`;
            mapIframe.title = 'HP Garage Location';
            
            mapContainer.appendChild(mapIframe);
            
            // Check if we're on mobile and explicitly set the size for mobile
            if (window.innerWidth <= 768) {
                // Give it a slight delay to ensure DOM has updated
                setTimeout(() => {
                    mapContainer.style.height = '100%';
                    mapIframe.style.height = '100%';
                    mapIframe.height = '100%';
                }, 100);
            }
        }
    };
    
    // Initialize map with a slight delay to ensure smooth page load
    setTimeout(initMap, 1000);

    // Video sound toggle
    const soundBtn = document.querySelector('.video-sound-btn');
    if (soundBtn) {
        soundBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const video = this.closest('.instagram-card-image').querySelector('video');
            video.muted = !video.muted;
            this.querySelector('i').className = video.muted ? 'fas fa-volume-xmark' : 'fas fa-volume-high';
        });
    }
});
