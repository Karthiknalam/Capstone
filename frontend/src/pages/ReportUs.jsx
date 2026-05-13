import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Send, User, Mail, Component } from "lucide-react";

export default function ReportUs() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    issueType: "",
    description: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Report Submitted:", form);
    alert("Your report has been submitted. Thank you!");
    setForm({ name: "", email: "", issueType: "", description: "" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-16 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl mx-auto p-8 bg-card border border-slate-700/50 shadow-2xl rounded-3xl backdrop-blur-md relative overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
        
        <div className="text-center mb-8 pt-2">
          <div className="inline-flex items-center justify-center p-3 bg-red-500/10 rounded-2xl mb-4 border border-red-500/20">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
            Report an Issue
          </h2>
          <p className="text-text-muted mt-2 text-sm font-medium">Found a bug or have feedback? Let us know below.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-text-muted mb-1.5 block">Name</label>
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-red-500 focus-within:border-transparent transition-all">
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
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-red-500 focus-within:border-transparent transition-all">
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
             <label className="text-sm font-medium text-text-muted mb-1.5 block">Issue Type</label>
             <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-4 py-3 focus-within:ring-2 focus-within:ring-red-500 focus-within:border-transparent transition-all">
               <Component className="text-slate-400 mr-3" size={18} />
               <select
                 name="issueType"
                 value={form.issueType}
                 onChange={handleChange}
                 className="w-full bg-transparent outline-none text-white placeholder-slate-500 appearance-none cursor-pointer"
                 required
               >
                 <option value="" disabled className="bg-slate-800 text-slate-400">Select Issue Type</option>
                 <option value="bug" className="bg-slate-800">Bug / Error</option>
                 <option value="feedback" className="bg-slate-800">Feedback</option>
                 <option value="chatbot_issue" className="bg-slate-800">Chatbot Response Issue</option>
                 <option value="other" className="bg-slate-800">Other</option>
               </select>
             </div>
          </div>

          <div>
             <label className="text-sm font-medium text-text-muted mb-1.5 block">Description</label>
             <textarea
               name="description"
               value={form.description}
               onChange={handleChange}
               placeholder="Describe the issue in detail..."
               className="w-full p-4 bg-background/50 border border-slate-700/50 rounded-xl outline-none focus:border-transparent focus:ring-2 focus:ring-red-500 text-white placeholder-slate-500 h-32 resize-none transition-all"
               required
             ></textarea>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold py-4 rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all"
          >
            <Send className="w-5 h-5" />
            Submit Report
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}