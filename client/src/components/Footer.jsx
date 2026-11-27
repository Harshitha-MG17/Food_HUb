import React from "react";
import { FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FaFacebook } from "react-icons/fa";
import MotionWrapper from "./animations/MotionWrapper";
import { motion } from "framer-motion";

const Footer = () => {
  return (
    <MotionWrapper className="bg-gray-800 text-white py-6 ">
      <div className="container mx-auto flex justify-between items-center px-4">
        {/* Left section */}
        <div>
          <h4 className="text-xl font-bold">Food Hub</h4>
          <p className="text-sm mt-2">Your monthly food subscription service</p>
        </div>

        {/* Middle section - Links */}
        <div className="flex gap-20">
          <div>
            <h5 className="text-lg font-semibold">Quick Links</h5>
            <ul className="text-sm mt-2 flex  flex-col gap-2">
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">Home</motion.li>
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">About</motion.li>
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">Contact</motion.li>
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">FAQ</motion.li>
            </ul>
          </div>
          <div>
            <h5 className="text-lg font-semibold">Support</h5>
            <ul className="text-sm mt-2 flex  flex-col gap-2">
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">Privacy Policy</motion.li>
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">Terms & Conditions</motion.li>
              <motion.li whileHover={{ x: 5, color: "#f97316" }} className="cursor-pointer transition-colors">Help Center</motion.li>
            </ul>
          </div>
        </div>

        {/* Right section - Social media links */}
        <div>
          <h5 className="text-lg font-semibold">Follow Us</h5>
          <div className="flex space-x-4 mt-2">
            <motion.a whileHover={{ scale: 1.2, color: "#1877F2" }} href="#" className="text-xl">
              <FaFacebook />
            </motion.a>
            <motion.a whileHover={{ scale: 1.2, color: "#E1306C" }} href="#" className="text-xl">
              <FaInstagram />
            </motion.a>
            <motion.a whileHover={{ scale: 1.2, color: "#1DA1F2" }} href="#" className="text-xl">
              <FaXTwitter />
            </motion.a>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="text-center mt-6 border-t border-gray-600 pt-4">
        <p className="text-sm">© 2025 Food Hub. All rights reserved.</p>
      </div>
    </MotionWrapper>
  );
};

export default Footer;
