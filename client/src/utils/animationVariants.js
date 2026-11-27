export const fadeIn = (direction = 'up', delay = 0) => {
  return {
    hidden: {
      y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
      x: direction === 'left' ? 20 : direction === 'right' ? -20 : 0,
      opacity: 0,
    },
    show: {
      y: 0,
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        duration: 1.25,
        delay: delay,
        ease: [0.25, 0.25, 0.25, 0.75],
      },
    },
  };
};

export const staggerContainer = (staggerChildren, delayChildren) => {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren: staggerChildren,
        delayChildren: delayChildren || 0,
      },
    },
  };
};

export const zoomIn = (delay, duration) => {
  return {
    hidden: {
      scale: 0,
      opacity: 0,
    },
    show: {
      scale: 1,
      opacity: 1,
      transition: {
        type: 'tween',
        delay: delay,
        duration: duration,
        ease: 'easeOut',
      },
    },
  };
};

export const slideIn = (direction, type, delay, duration) => {
  return {
    hidden: {
      x: direction === 'left' ? '-100%' : direction === 'right' ? '100%' : 0,
      y: direction === 'up' ? '100%' : direction === 'down' ? '100%' : 0,
    },
    show: {
      x: 0,
      y: 0,
      transition: {
        type: type,
        delay: delay,
        duration: duration,
        ease: 'easeOut',
      },
    },
  };
};

// 3D Tilt Effect for Cards
export const tiltHover = {
  hover: {
    scale: 1.05,
    rotateX: 5,
    rotateY: 5,
    boxShadow: "0px 20px 40px rgba(0,0,0,0.2)",
    z: 50,
    transition: { type: "spring", stiffness: 300, damping: 20 }
  },
  tap: { scale: 0.95, rotateX: 0, rotateY: 0, z: 0 }
};

// 3D Floating Effect
export const float3D = {
  animate: {
    y: [0, -20, 0],
    rotateX: [0, 5, 0],
    rotateY: [0, -5, 0],
    transition: {
      duration: 5,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};

// 3D Entrance Animation
export const fadeIn3D = (direction = 'up', delay = 0) => {
  return {
    hidden: {
      y: direction === 'up' ? 50 : direction === 'down' ? -50 : 0,
      x: direction === 'left' ? 50 : direction === 'right' ? -50 : 0,
      opacity: 0,
      scale: 0.9,
      rotateX: direction === 'up' ? 15 : -15,
      z: -100
    },
    show: {
      y: 0,
      x: 0,
      opacity: 1,
      scale: 1,
      rotateX: 0,
      z: 0,
      transition: {
        type: 'spring',
        duration: 1.5,
        delay: delay,
        bounce: 0.4
      },
    },
  };
};

// Standard Effects
export const hoverEffect = {
  hover: {
    scale: 1.03,
    boxShadow: "0px 10px 30px rgba(0,0,0,0.1)",
    transition: { type: "spring", stiffness: 300 }
  },
  tap: { scale: 0.95 }
};

export const simpleFade = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5 }
  }
};
