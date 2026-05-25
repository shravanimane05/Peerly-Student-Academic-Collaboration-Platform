import React from 'react';
import loginImg from '../assests/loginImg.png';
import { BookOpen } from 'lucide-react';

const AuthLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col-reverse lg:flex-row">

    {/* LEFT — Image */}
    <div className="hidden lg:flex w-[45%] h-screen sticky top-0 items-center justify-center bg-white p-8">
      <img
        src={loginImg}
        alt="Students collaborating"
        className="w-full max-h-[620px] object-contain"
      />
    </div>

    {/* RIGHT — Form */}
    <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-white min-h-screen">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-blue-600 p-2 rounded-lg">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">Peerly</span>
        </div>
        {children}
      </div>
    </div>

  </div>
);

export default AuthLayout;
