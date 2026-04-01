import { useState } from 'react';

// Story Making Module 2 - Keeps Slides Context
export default function Chapter2({ onBack }: { onBack: () => void }) {
  const [stage, setStage] = useState(0);
  const [showPopup, setShowPopup] = useState<{title: string, message: string, onConfirm: () => void} | null>(null);

  const slideUrl = "https://docs.google.com/presentation/d/e/2PACX-1vSLeat4BMemFE4L40ORFeojVDo2odlJHqdjwwMMkFf78RlpJYI2qIbz0CYAg2aVJX6d6dTJGxbsvY_0/pubembed?start=true&loop=true&delayms=3000";

  return (
    <div className="absolute inset-0 z-50 bg-[#fef08a] flex flex-col p-8 overflow-y-auto">
      <div className="flex justify-between items-center mb-8 pointer-events-auto">
        <button 
          onClick={(e) => { e.stopPropagation(); onBack(); }}
          className="px-6 py-3 font-bold bg-white text-xl border-4 border-black rounded-full shadow-[0_6px_0_0_#000] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000] transition-all"
        >
          ← Back to Map
        </button>
        <h1 className="text-4xl font-quicksand font-black bg-white px-8 py-3 rounded-full border-4 border-black shadow-[0_6px_0_0_#000] text-blue-600">
          Module 2: Story Time
        </h1>
        <div className="w-32"></div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto w-full pointer-events-auto">
        {stage === 0 ? (
          <div className="bg-white rounded-[3rem] border-8 border-black p-12 shadow-[16px_16px_0_0_#000] flex flex-col items-center text-center gap-8">
             <div className="bg-pink-300 p-8 rounded-3xl border-4 border-white shadow-inner w-full">
               <h2 className="text-4xl font-bold font-quicksand mb-4">Make Your Own Story</h2>
               <p className="text-xl font-nunito font-semibold bg-white p-4 rounded-xl border-4 border-black text-black">
                 Watch the slides below and get ready to use your imagination!
               </p>
             </div>
             
             <div className="w-full aspect-video bg-slate-200 border-4 border-black rounded-3xl shadow-[0_8px_0_0_#000] overflow-hidden flex items-center justify-center relative">
                 <iframe src={slideUrl} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
             </div>

             <button onClick={() => setStage(1)} className="px-10 py-5 bg-yellow-400 text-3xl font-black rounded-full border-4 border-black shadow-[0_8px_0_0_#000] hover:-translate-y-2 hover:shadow-[0_12px_0_0_#000] transition-all">
                Let's Create Stories! 🚀
             </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-8">
            <div className="bg-white rounded-[3rem] border-8 border-black p-8 shadow-[12px_12px_0_0_#000] sticky top-8 h-fit">
              <div className="w-full aspect-video bg-slate-200 border-4 border-black rounded-3xl overflow-hidden mb-4">
                 <iframe src={slideUrl} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
              </div>
               <div className="text-center font-bold text-2xl font-quicksand bg-green-400 p-4 rounded-xl border-4 border-black text-white">
                  Story Prompts
               </div>
            </div>

            <div className="flex flex-col gap-6">
                <div className="bg-blue-100 rounded-3xl border-4 border-black p-8 shadow-[8px_8px_0_0_#000]">
                    <h3 className="text-3xl font-black font-quicksand mb-6 border-b-4 border-black pb-2 text-blue-800">Use the ideas to create a short story.</h3>
                    
                    <div className="space-y-4 mb-8">
                      <p className="text-xl font-bold font-nunito bg-white p-3 rounded-lg border-2 border-black">🤔 What is happening in the picture?</p>
                      <p className="text-xl font-bold font-nunito bg-white p-3 rounded-lg border-2 border-black">🔮 What might happen next?</p>
                      <p className="text-xl font-bold font-nunito bg-white p-3 rounded-lg border-2 border-black">🎬 How does the story end?</p>
                    </div>

                    <div className="mb-8">
                      <h4 className="text-2xl font-black font-quicksand mb-4">Start your story like:</h4>
                      <div className="flex flex-wrap gap-4">
                        <span className="bg-yellow-300 text-black font-black text-xl px-6 py-3 border-4 border-black rounded-xl shadow-[4px_4px_0_0_#000]">“Once upon a time…”</span>
                        <span className="bg-pink-300 text-black font-black text-xl px-6 py-3 border-4 border-black rounded-xl shadow-[4px_4px_0_0_#000]">“One day…”</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border-4 border-purple-500 p-6 shadow-inner">
                      <h4 className="text-2xl font-black text-purple-600 font-quicksand mb-4 uppercase tracking-wider">Bonus Challenge</h4>
                      <p className="font-bold text-gray-600 mb-2">Add these to your story:</p>
                      <ul className="text-lg font-nunito font-black text-black space-y-3">
                        <li className="flex items-center gap-2"><span className="text-green-500 text-2xl">✔</span> A problem in the story</li>
                        <li className="flex items-center gap-2"><span className="text-green-500 text-2xl">✔</span> A solution</li>
                        <li className="flex items-center gap-2"><span className="text-green-500 text-2xl">✔</span> A fun or surprising ending</li>
                      </ul>
                    </div>
                </div>

                <button onClick={() => setShowPopup({ title: "Yay!", message: "You completed Chapter 2! 🎉", onConfirm: () => { setShowPopup(null); onBack(); } })} className="px-8 py-6 bg-green-500 text-white border-4 border-black shadow-[0_8px_0_0_#000] font-black text-3xl rounded-full mt-4 self-end hover:-translate-y-1 active:translate-y-1 active:shadow-none transition-all mb-12">
                   Finish Activity! 🎉
                </button>
            </div>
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
