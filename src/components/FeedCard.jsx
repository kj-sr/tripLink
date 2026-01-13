import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { 
  updateDoc, doc, arrayUnion, arrayRemove, deleteDoc, 
  collection, addDoc, onSnapshot, query, orderBy 
} from "firebase/firestore";

function FeedCard({ feed, currentUser, onClickTitle, isDetailView }) {
  const [isLiked, setIsLiked] = useState(
    feed.likedBy?.includes(currentUser?.uid) || false
  );
  const [isBookmarked, setIsBookmarked] = useState(
    feed.bookmarkedBy?.includes(currentUser?.uid) || false
  );
  
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const serverLike = feed.likedBy?.includes(currentUser?.uid) || false;
    const serverBookmark = feed.bookmarkedBy?.includes(currentUser?.uid) || false;
    if (isLiked !== serverLike) setIsLiked(serverLike);
    if (isBookmarked !== serverBookmark) setIsBookmarked(serverBookmark);
  }, [feed, currentUser, isLiked, isBookmarked]);

  useEffect(() => {
    if (!isDetailView) return;
    const q = query(collection(db, "requests", feed.id, "comments"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [isDetailView, feed.id]);

  const toggleLike = async (e) => {
    e.stopPropagation();
    if (!currentUser) return alert("로그인이 필요합니다.");
    const feedRef = doc(db, "requests", feed.id);
    const next = !isLiked;
    setIsLiked(next);
    try {
      if (isLiked) await updateDoc(feedRef, { likedBy: arrayRemove(currentUser.uid) });
      else await updateDoc(feedRef, { likedBy: arrayUnion(currentUser.uid) });
    } catch (err) { setIsLiked(!next); }
  };

  const toggleBookmark = async (e) => {
    e.stopPropagation();
    if (!currentUser) return alert("로그인이 필요합니다.");
    const feedRef = doc(db, "requests", feed.id);
    const next = !isBookmarked;
    setIsBookmarked(next);
    try {
      if (isBookmarked) await updateDoc(feedRef, { bookmarkedBy: arrayRemove(currentUser.uid) });
      else await updateDoc(feedRef, { bookmarkedBy: arrayUnion(currentUser.uid) });
    } catch (err) { setIsBookmarked(!next); }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!currentUser) return alert("로그인이 필요합니다.");
    try {
      await addDoc(collection(db, "requests", feed.id, "comments"), {
        text: newComment,
        userId: currentUser.uid,
        nickname: currentUser.nickname || "익명",
        createdAt: new Date(),
      });
      setNewComment("");
    } catch (err) { console.error(err); }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "requests", feed.id, "comments", commentId));
    } catch (error) { console.error(error); }
  };

  const formatDate = (d) => {
    if (!d) return '';
    const date = new Date(d);
    return isNaN(date) ? d : `${date.getFullYear()}.${date.getMonth()+1}.${date.getDate()}`;
  };

  const isNewFormat = feed.location && feed.priorities;

  return (
    <div className={`feed-card ${isDetailView ? 'detail-mode' : ''}`}>
      
      {/* ★ [수정됨] 클릭 영역 Wrapper 시작 (제목 ~ Likes/Dislikes) */}
      <div 
        className="feed-content-clickable"
        onClick={() => !isDetailView && onClickTitle && onClickTitle(feed)}
      >
        {/* 헤더 */}
        <div className="feed-header">
          <h3 className="feed-title">
            {feed.title} {!isDetailView && <span className="arrow-icon">&gt;</span>}
          </h3>
          <div className="feed-meta">
            <span className="feed-author">{feed.nickname}님</span>
            <span className="feed-date">
              {feed.createdAt?.seconds ? new Date(feed.createdAt.seconds * 1000).toLocaleDateString() : '방금 전'}
            </span>
          </div>
        </div>

        {/* 뱃지 정보 */}
        {isNewFormat && (
          <div className="feed-badges">
            <span className="badge location-badge">📍 {feed.location.region} {feed.location.city}</span>
            <span className="badge info-badge">👥 {feed.personnel}</span>
            <span className="badge theme-badge">🎨 {feed.theme}</span>
            <span className="badge budget-badge">💰 {Math.floor(feed.budget / 10000)}만원</span>
          </div>
        )}

        <hr className="feed-divider" />

        {/* 일정 */}
        <div className="feed-section">
          <span className="section-label">📅 일정:</span>
          <span className="section-value">{formatDate(feed.startDate)} ~ {formatDate(feed.endDate)}</span>
        </div>

        {/* 호불호 상세 */}
        {isNewFormat && (
          <div className="req-container">
            <div className="req-box like-req">
              <div className="req-title">🙆‍♂️ Likes</div>
              <p className="req-text">{feed.positiveReq || "-"}</p>
            </div>
            <div className="req-box hate-req">
              <div className="req-title">🙅‍♂️ Dislikes</div>
              <p className="req-text">{feed.negativeReq || "-"}</p>
            </div>
          </div>
        )}
      </div> 
      {/* ★ 클릭 영역 Wrapper 끝 */}


      {/* --- 액션 버튼 영역 (여기는 클릭해도 이동 안 함) --- */}
      <div className="feed-actions">
        <button className={`action-icon-btn ${isLiked ? 'active-like' : ''}`} onClick={toggleLike}>
          {isLiked ? "❤️" : "🤍"} 좋아요 <span className="count-text">{feed.likedBy ? feed.likedBy.length : 0}</span>
        </button>

        <button className={`action-icon-btn ${isBookmarked ? 'active-bookmark' : ''}`} onClick={toggleBookmark}>
          {isBookmarked ? "🔖 저장됨" : "🏷️ 저장"}
        </button>

        {!isDetailView && (
          <div className="action-info-item">
             💬 {comments.length > 0 ? comments.length : "댓글"}
          </div>
        )}
      </div>

      {/* --- [상세 페이지 전용] 댓글 & 제안 --- */}
      {isDetailView && (
        <div className="detail-features">
          <hr className="feed-divider" />
          <button className="proposal-btn" onClick={() => alert("제안서 작성 기능은 준비 중입니다! 🚀")}>
            📝 이 여행 제안하기
          </button>

          <div className="comments-section">
            <h4 style={{margin:'0 0 10px 0', fontSize:'14px'}}>💬 댓글 ({comments.length})</h4>
            <div className="comments-list">
              {comments.length === 0 ? <p className="no-comments">가장 먼저 댓글을 남겨보세요!</p> : 
                comments.map(c => {
                  const canDelete = (c.userId === currentUser?.uid) || (feed.userId === currentUser?.uid);
                  return (
                    <div key={c.id} className="comment-item-row">
                      <div className="comment-content">
                        <span className="comment-author">{c.nickname}</span>
                        <span className="comment-text">{c.text}</span>
                      </div>
                      {canDelete && <button className="comment-delete-btn" onClick={() => handleDeleteComment(c.id)}>✕</button>}
                    </div>
                  );
                })
              }
            </div>
            <form onSubmit={handleSubmitComment} className="comment-form">
              <input type="text" className="comment-input" placeholder="궁금한 점을 물어보세요..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
              <button type="submit" className="comment-submit-btn">등록</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FeedCard;