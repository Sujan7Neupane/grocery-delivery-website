"use client";

import { useState } from "react";

import WelcomePage from "../components/WelcomePage";
import RegisterForm from "../components/RegisterForm";

const Register = () => {
  const [currentStep, setCurrentStep] = useState(1);
  return (
    <div>
      {currentStep === 1 ? (
        <WelcomePage nextStep={setCurrentStep} />
      ) : (
        <RegisterForm prevStep={setCurrentStep} />
      )}
    </div>
  );
};

export default Register;
