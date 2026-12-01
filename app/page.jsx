import Hero from '@/components/Hero';
import Features from '@/components/Features';
import EnquiryForm from '@/components/EnquiryForm';
import Treatments from '@/components/Treatments';
import About from '@/components/About';
import WhyChoose from '@/components/WhyChoose';
import ContactForm from '@/components/ContactForm';

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <EnquiryForm />
      <Treatments />
      <About />
      <WhyChoose />
      <ContactForm />
    </>
  );
}
