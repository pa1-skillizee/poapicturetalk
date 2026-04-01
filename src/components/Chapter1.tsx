import { useState } from 'react';

// Picture Talk (No specific character names context here)
export default function Chapter1({ onBack }: { onBack: () => void }) {
  const [stage, setStage] = useState(0);
  const [answers, setAnswers] = useState<{[key: number]: number}>({});
  const [showPopup, setShowPopup] = useState<{title: string, message: string, onConfirm: () => void} | null>(null);

  const handleSelect = (qIndex: number, optionIdx: number) => {
      setAnswers(prev => ({...prev, [qIndex]: optionIdx}));
  };

  const questions = [
    { q: "1. Who are in the picture?", prefix: "They are...", options: ["Children playing", "Adults sleeping", "Dogs barking"], correct: 0 },
    { q: "2. What are they doing?", prefix: "They are...", options: ["Playing together", "Fighting", "Eating lunch"], correct: 0 },
    { q: "3. How do they feel?", prefix: "They feel...", options: ["Happy", "Angry", "Sad"], correct: 0 }
  ];

  const isAllAnswered = Object.keys(answers).length === questions.length;
  const imageUrl = "https://login.skillizee.io/s/articles/69ccef44a6a9660646ca7120/images/image-20260401154123-1.png";

  return (
    <div className="absolute inset-0 z-50 bg-[#e0f2fe] flex flex-col p-8 overflow-y-auto">
      <div className="flex justify-between items-center mb-8 pointer-events-auto">
        <button 
          onClick={(e) => { e.stopPropagation(); onBack(); }}
          className="px-6 py-3 font-bold bg-white text-xl border-4 border-black rounded-full shadow-[0_6px_0_0_#000] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000] transition-all"
        >
          ← Back to Map
        </button>
        <h1 className="text-4xl font-quicksand font-black bg-white px-8 py-3 rounded-full border-4 border-black shadow-[0_6px_0_0_#000] text-blue-600">
          Module 1: Picture Talk
        </h1>
        <div className="w-32"></div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto w-full pointer-events-auto">
        {stage === 0 && (
          <div className="bg-white rounded-[3rem] border-8 border-black p-12 shadow-[16px_16px_0_0_#000] flex flex-col items-center text-center gap-8">
             <div className="bg-pink-300 p-8 rounded-3xl border-4 border-white shadow-inner w-full">
               <h2 className="text-3xl font-bold font-quicksand mb-4">Let's Talk About the Picture!</h2>
               <p className="text-xl font-nunito font-semibold bg-white p-4 rounded-xl border-4 border-black text-black">
                 Look closely at the image and answer what you see.
               </p>
             </div>
             
             <div className="w-full max-w-3xl bg-white border-4 border-black rounded-3xl shadow-[0_8px_0_0_#000] overflow-hidden flex items-center justify-center p-4">
                 <img src={imageUrl} alt="Children playing" className="w-full h-auto rounded-2xl" />
             </div>

             <button onClick={() => setStage(1)} className="px-10 py-5 bg-yellow-400 text-3xl font-black rounded-full border-4 border-black shadow-[0_8px_0_0_#000] hover:-translate-y-2 hover:shadow-[0_12px_0_0_#000] transition-all">
                Let's Answer Questions! 🚀
             </button>
          </div>
        )}
        
        {stage === 1 && (
          <div className="grid grid-cols-2 gap-8">
            <div className="bg-white rounded-[3rem] border-8 border-black p-8 shadow-[12px_12px_0_0_#000] sticky top-8 h-fit">
              <div className="w-full bg-white border-4 border-black rounded-3xl overflow-hidden mb-4 p-4">
                 <img src={imageUrl} alt="Children playing" className="w-full h-auto rounded-2xl" />
              </div>
               <div className="text-center font-bold text-2xl font-quicksand bg-green-400 p-4 rounded-xl border-4 border-black text-white">
                  Look & Answer
               </div>
            </div>

            <div className="flex flex-col gap-6 pb-20">
                {questions.map((item, idx) => (
                  <div key={idx} className="bg-amber-100 rounded-3xl border-4 border-black p-6 shadow-[8px_8px_0_0_#000]">
                      <h3 className="text-2xl font-bold font-quicksand mb-4">{item.q}</h3>
                      <div className="flex flex-col gap-4">
                        <span className="font-bold text-xl font-nunito bg-white w-max px-4 py-2 border-2 border-black rounded-lg">{item.prefix}</span>
                        <div className="flex flex-col gap-2">
                           {item.options.map((opt, i) => {
                             const isSelected = answers[idx] === i;
                             const isCorrect = item.correct === i;
                             
                             let btnClass = "px-4 py-4 font-bold border-4 border-black rounded-xl transition-colors text-left ";
                             if (isSelected) {
                                btnClass += isCorrect ? "bg-green-400 text-white" : "bg-red-400 text-white";
                             } else {
                                btnClass += "bg-white hover:bg-gray-100 text-black";
                             }

                             return (
                               <button 
                                 key={i} 
                                 onClick={() => handleSelect(idx, i)}
                                 className={btnClass}
                               >
                                 {opt}
                                 {isSelected && (isCorrect ? " ✅ Correct!" : " ❌ Try again")}
                               </button>
                             );
                           })}
                        </div>
                      </div>
                  </div>
                ))}

                <button 
                   onClick={() => isAllAnswered ? setStage(2) : setShowPopup({ title: "Incomplete", message: "Please answer all questions first!", onConfirm: () => setShowPopup(null) })} 
                   className={`px-8 py-4 text-white border-4 border-black shadow-[0_8px_0_0_#000] font-black text-2xl rounded-full mt-4 self-end hover:-translate-y-1 ${isAllAnswered ? 'bg-green-500' : 'bg-gray-400'}`}
                >
                   {isAllAnswered ? "See Example Story! 📖" : "Complete answers to continue"}
                </button>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="bg-white rounded-[3rem] border-8 border-black p-12 shadow-[16px_16px_0_0_#000] flex flex-col items-center text-center gap-8 mb-12">
             <div className="bg-purple-300 p-8 rounded-3xl border-4 border-white shadow-inner w-full">
               <h2 className="text-4xl font-bold font-quicksand mb-4">Example Story!</h2>
               <p className="text-xl font-nunito font-semibold bg-white p-4 rounded-xl border-4 border-black text-black">
                 Here is a story made from the picture! See how we used the answers to create it. Now you can make your own story using photographs in Module 2!
               </p>
             </div>
             
             <div className="flex flex-row gap-8 w-full border-4 border-black shadow-[8px_8px_0_0_#000] bg-white rounded-3xl p-8">
                 <div className="flex-1 bg-white border-4 border-black rounded-3xl shadow-inner overflow-hidden flex items-center justify-center p-4">
                     <img src={imageUrl} alt="Children playing" className="w-full h-auto rounded-xl" />
                 </div>
                 <div className="flex-1 bg-yellow-100 border-4 border-black rounded-3xl shadow-[0_4px_0_0_#000] p-8 flex flex-col justify-center text-left">
                    <h3 className="text-3xl font-black font-quicksand mb-4 border-b-4 border-black pb-2">A Day at the Park</h3>
                    <p className="text-2xl font-nunito leading-relaxed font-bold">
                      One sunny day, some children went to the park playing together happily. They found an empty space and started drawing and running around! They felt very happy and proud. It was the best day!
                    </p>
                 </div>
             </div>

             <button onClick={() => setShowPopup({ title: "Awesome!", message: "Let's go to Module 2! 🎉", onConfirm: () => { setShowPopup(null); onBack(); } })} className="px-10 py-5 bg-green-500 text-white text-3xl font-black rounded-full border-4 border-black shadow-[0_8px_0_0_#000] hover:-translate-y-2 hover:shadow-[0_12px_0_0_#000] transition-all">
                Finish Module 1! 🎉
             </button>
          </div>
        )}
      </div>

      {/* POPUP MODAL */}
      {showPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-auto">
          <div className="bg-[#fffbeb] border-8 border-black rounded-3xl p-10 max-w-xl text-center shadow-[16px_16px_0_0_#000] animate-bounce-in">
            <h2 className="text-4xl font-quicksand font-black text-rose-500 mb-6">{showPopup.title}</h2>
            <p className="text-2xl font-nunito font-bold text-gray-800 mb-8 leading-snug">{showPopup.message}</p>
            <button 
              onClick={showPopup.onConfirm}
              className="bg-yellow-400 text-3xl font-black rounded-full border-4 border-black px-12 py-4 shadow-[0_8px_0_0_#000] hover:-translate-y-2 hover:shadow-[0_12px_0_0_#000] transition-all"
            >
              OK!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
