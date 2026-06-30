import { motion } from "framer-motion";

const Loader = () => {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-white dark:bg-gray-900 z-50"
      role="status"
      aria-label="Loading"
    >
      <div className="relative flex flex-col items-center">

        {/* Rotating Circle */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "linear",
          }}
          className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full"
        />

        {/* Center Pulse */}
        <motion.div
          animate={{ scale: [1, 1.25, 1] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute flex items-center justify-center"
        >
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full" />
        </motion.div>

        {/* Text */}
        <p className="mt-6 text-gray-600 dark:text-gray-400 font-medium">
          Loading...
        </p>

      </div>
    </div>
  );
};

export default Loader;