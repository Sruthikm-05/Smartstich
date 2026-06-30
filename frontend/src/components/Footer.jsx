import { HeartIcon } from '@heroicons/react/24/solid'

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-6">
      <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-600 dark:text-gray-400">
        <div className="flex items-center space-x-2">
          <span>© {new Date().getFullYear()} SmartStitch</span>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <span>All rights reserved</span>
        </div>
        
        <div className="flex items-center space-x-4 mt-2 md:mt-0">
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
            Terms of Service
          </a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
            Contact
          </a>
        </div>

        <div className="flex items-center space-x-1 mt-2 md:mt-0">
          <span>Made with</span>
          <HeartIcon className="h-4 w-4 text-red-500" />
          <span>by SmartStitch Team</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer