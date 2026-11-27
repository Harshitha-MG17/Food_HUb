import React from 'react';
import { motion } from 'framer-motion';
import { fadeIn, staggerContainer } from '../../utils/animationVariants';
// import { cn } from '../../utils/cn'; // Removed to fix Duplicate declaration error

// Small utility for class merging if not present elsewhere
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const MotionWrapper = ({
    children,
    className,
    variant = 'fade',
    delay = 0,
    direction = 'up',
    viewport = { once: true, amount: 0.25 }
}) => {

    if (variant === 'container') {
        return (
            <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="show"
                viewport={viewport}
                className={cn(className)}
            >
                {children}
            </motion.div>
        );
    }

    // individual item
    return (
        <motion.div
            variants={fadeIn(direction, delay)}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className={cn(className)}
        >
            {children}
        </motion.div>
    );
};

export default MotionWrapper;
