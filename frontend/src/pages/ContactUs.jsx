import { useState } from "react";
import { motion } from "framer-motion";
import { Send, User, Mail, MessageSquare } from "lucide-react";

export default function ContactUs() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Message Sent:", form);
    alert("Message sent! We will get back to you soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-16 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl mx-auto p-8 bg-card border border-slate-700/50 shadow-2xl rounded-3xl backdrop-blur-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/20 rounded-2xl mb-4">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Contact Us
          </h2>
          <p className="text-text-muted mt-2 text-sm font-medium">We'd love to hear from you. Reach out anytime.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-text-muted mb-1.5 block">Name</label>
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
              <User className="text-slate-400 mr-3" size={18} />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full bg-transparent outline-none text-white placeholder-slate-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-text-muted mb-1.5 block">Email</label>
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
              <Mail className="text-slate-400 mr-3" size={18} />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full bg-transparent outline-none text-white placeholder-slate-500"
                required
              />
            </div>
          </div>

          <div>
             <label className="text-sm font-medium text-text-muted mb-1.5 block">Message</label>
             <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="How can we help you?"
                className="w-full p-4 bg-background/50 border border-slate-700/50 rounded-xl outline-none focus:border-transparent focus:ring-2 focus:ring-primary text-white placeholder-slate-500 h-32 resize-none transition-all"
                required
             ></textarea>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-white font-bold py-4 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all"
          >
            <Send className="w-5 h-5" />
            Send Message
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}