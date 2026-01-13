import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { 
  updateDoc, doc, arrayUnion, arrayRemove, deleteDoc, 
  collection, addDoc, onSnapshot, query, orderBy 
} from "firebase/firestore";

function FeedCard({ feed, currentUser, onClickTitle, isDetailView }) {
  // 1. 좋아요/북마크 상태
  const [isLiked, setIsLiked] = useState(
    feed.likedBy?.includes(currentUser?.uid) || false
  );
  const [isBookmarked, setIsBookmarked] = useState(
    feed.bookmarkedBy?.includes(currentUser?.uid) || false
  );
  
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  // DB 동기화
  useEffect(() => {
    const serverLike = feed.likedBy?.includes(currentUser?.uid) || false;
    const serverBookmark = feed.bookmarkedBy?.includes(currentUser?.uid) || false;
    
    if (isLiked !== serverLike) setIsLiked(serverLike);
    if (isBookmarked !== serverBookmark) setIsBookmarked(serverBookmark);
  }, [feed, currentUser, isLiked, isBookmarked]);

  // 댓글 로딩 (상세화면일 때만)
  useEffect(() => {
    if (!isDetailView) return;
    const q = query(collection(db, "requests", feed.id, "comments"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [isDetailView, feed.id]);

  // 좋아요 토글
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

  // 북마크 토글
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

  // 댓글 등록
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

  // 댓글 삭제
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
      
      {/* 클릭 영역 Wrapper (제목 ~ Likes/Dislikes) */}
      <div 
        className="feed-content-clickable"
        onClick={() => !isDetailView && onClickTitle && onClickTitle(feed)}
      >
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

        {isNewFormat && (
          <div className="feed-badges">
            <span className="badge location-badge">📍 {feed.location.region} {feed.location.city}</span>
            <span className="badge info-badge">👥 {feed.personnel}</span>
            <span className="badge theme-badge">🎨 {feed.theme}</span>
            <span className="badge budget-badge">💰 {Math.floor(feed.budget / 10000)}만원</span>
          </div>
        )}

        <hr className="feed-divider" />

        <div className="feed-section">
          <span className="section-label">📅 일정:</span>
          <span className="section-value">{formatDate(feed.startDate)} ~ {formatDate(feed.endDate)}</span>
        </div>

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
      {/* Wrapper 끝 */}

      {/* 액션 버튼 (좋아요/북마크) */}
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

      {/* 상세 페이지일 때: 댓글 영역만 표시 (제안 버튼 삭제됨) */}
      {isDetailView && (
        <div className="detail-features">
          <hr className="feed-divider" />
          
          {/* ❌ 삭제됨: <button className="proposal-btn" ...> */}
          {/* 버튼은 이제 TripDetail.jsx의 하단바(fixed-bottom-action)에서 담당합니다. */}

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