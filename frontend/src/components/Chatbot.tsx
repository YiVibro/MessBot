import React, { useState,useEffect,useRef } from 'react';
import axios from 'axios';
import { Button } from './ui/button';

interface Message {
  from: 'user' | 'bot';
  text: string;
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: 'bot', text: "👋 Hi! How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = { from: 'user', text: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/isthere', {
        message: trimmed,
        userId: '123456',
      });

      const botMsg: Message = { from: 'bot', text: response.data.response };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Error from chatbot:", error);
      setMessages(prev => [...prev, { from: 'bot', text: "❌ Something went wrong. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleButtonClick = async (msg: string) => {
    const userMsg: Message = { from: 'user', text: msg };
    setMessages(prev => [...prev, userMsg]);

    try {
      const response = await axios.post('http://localhost:5000/chat', {
        message: msg,
        userId: '123456',
      });

      const botMsg: Message = { from: 'bot', text: response.data.reply };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      setMessages(prev => [...prev, { from: 'bot', text: "❌ Failed to fetch reply." }]);
    }
  };

  const renderMessages = () => (
    <div className="h-64 overflow-y-auto space-y-2 pr-2">
      {messages.map((msg, idx) => (
        <div key={idx} className={`text-${msg.from === 'user' ? 'right' : 'left'}`}>
          <span className={`inline-block px-3 py-1 rounded-lg max-w-[80%] break-words ${
            msg.from === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-white'
          }`}>
            {msg.text}
          </span>
        </div>
      ))}
      <div ref={messagesEndRef}/>
    </div>
  );

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
}, [messages]);

  return (
    <div>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 z-50 bg-blue-500 text-white rounded-full p-3 shadow-lg animate-bounce"
      >
        💬
      </Button>

      {isOpen && (
        <div className="fixed bottom-20 right-4 z-50 w-80 bg-gradient-to-br from-violet-700 via-lime-300 to-violet-700 p-1 rounded-xl shadow-lg">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            {renderMessages()}
             
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full p-2 mt-2 border rounded dark:bg-gray-800 border-blue-200"
              placeholder="Type your message..."
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
            />

            <Button
              onClick={handleSend}
              className="mt-2 w-full bg-blue-500 text-white dark:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Send'}
            </Button>
           
          </div>
          
        </div>
      )}
    </div>
  );
};

export default Chatbot;




// import React, { useState } from 'react';
// import axios from 'axios';
// import { Button } from './ui/button';

// const Chatbot = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [messages, setMessages] = useState([
//     { from: 'bot', text: "👋 Hi! How can I help you today?" }
//   ]);
//   const [input, setInput] = useState('');

//   const handleSend = async () => {
//     if (!input.trim()) return;

//     const userMsg = { from: 'user', text: input };
//     setMessages((prev) => [...prev, userMsg]);

//     const response = await axios.post('http://localhost:8000/isthere', {
//       message: input,
//       userId: '123456',
//     });
//    console.log(response.data)
//    JSON.stringify(response.data.response)
//     const botMsg = { from: 'bot', text: response.data.response };
//     setMessages((prev) => [...prev, botMsg]);
//     setInput('');
//   };

//   const handleButtonClick = async (msg:string) => {
//     setMessages((prev) => [...prev, { from: 'user', text: msg }]);

//     const response = await axios.post('http://localhost:5000/chat', {
//       message: msg,
//       userId: '123456',
//     });

//     const botMsg = { from: 'bot', text: response.data.reply };
//     setMessages((prev) => [...prev, botMsg]);
//   };

//   return (
//     <div>
//       <Button
//         onClick={() => setIsOpen(!isOpen)}
//         className="fixed bottom-4 right-4 z-50 bg-blue-500 text-white rounded-full p-3 shadow-lg animate-bounce "
// >
//   💬
// </Button>
//       {isOpen && (
        
//           <div className=" w-82 h-98 p-4 rounded-lg shadow-lg fixed bottom-15 right-3 z-50 
//                bg-size-[500px] bg-center
//                animate-rgb
//                bg-conic/decreasing from-violet-700 via-lime-300 to-violet-700 
//                ">
              
//             <div className="fixed bottom-16 right-4 z-50 w-80 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-4">
//               <div className="h-64 overflow-y-auto">
//                 {messages.map((msg, index) => (
//                   <div key={index} className={`mb-2 ${msg.from === 'user' ? 'text-right' : 'text-left'}`}>
//                     <span className={`inline-block px-3 py-1 rounded-lg ${msg.from === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-black'}
//                     ${msg.from === 'user' ? 'bg-gray-700 text-white' : 'bg-gray-600 text-white'}`}>
//                       {msg.text}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//               <input
//                 type="text"
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 className="w-full p-2 border rounded mt-2 dark:bg-gray-800 border-2 border-blue-100"
//                 placeholder="Type your message..."
//               />
//               <Button onClick={handleSend} className="mt-2 w-full bg-blue-500 text-white dark:bg-blue-700">Send</Button>
//             </div>

// </div>
//       )}
//     </div>
//   );
// };

// export default Chatbot;
