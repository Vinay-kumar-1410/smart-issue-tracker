import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { issueService } from '../services/issueService';
import { adminService } from '../services/adminService';
import { PriorityBadge, StatusBadge } from '../components/Badges';

export default function IssueDetailPage({ onRefreshNotifications }) {
  const { id } = useParams();
  const { user } = useAuth();

  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [history, setHistory] = useState([]);
  const [developers, setDevelopers] = useState([]);

  const [selectedDev, setSelectedDev] = useState('');
  const [commentText, setCommentText] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [reasonText, setReasonText] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', msg: '' });

  const loadAll = useCallback(async () => {
    try {
      const [iData, cData, aData, hData] = await Promise.all([
        issueService.getById(id),
        issueService.getComments(id),
        issueService.getAttachments(id),
        issueService.getHistory(id),
      ]);
      setIssue(iData);
      setSelectedDev(iData.assignedToId ? String(iData.assignedToId) : '');
      setComments(cData);
      setAttachments(aData);
      setHistory(hData);
      if (user?.role === 'ADMIN') {
        const devs = await adminService.getDevelopers();
        setDevelopers(devs);
      }
      if (onRefreshNotifications) onRefreshNotifications();
    } catch (err) {
      setFeedback({ type: 'danger', msg: err.response?.data?.message || 'Failed to load issue details.' });
    }
  }, [id, user?.role, onRefreshNotifications]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const runAction = async (fn, successMsg) => {
    setFeedback({ type: '', msg: '' });
    try {
      await fn();
      setFeedback({ type: 'success', msg: successMsg });
      setReasonText('');
      setResolutionNotes('');
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'danger', msg: err.response?.data?.message || 'Action failed.' });
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await runAction(async () => {
      await issueService.addComment(id, commentText);
      setCommentText('');
    }, 'Comment added.');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    await runAction(async () => {
      await issueService.uploadAttachment(id, uploadFile);
      setUploadFile(null);
      e.target.reset();
    }, 'File uploaded.');
  };

  if (!issue) {
    return (
      <div className="container py-5 text-center">
        {feedback.msg ? <div className="alert alert-danger">{feedback.msg}</div> : <div className="spinner-border text-primary" />}
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="mb-3">
        <Link to="/issues" className="text-decoration-none small">← Back to Issues</Link>
      </div>

      {feedback.msg && <div className={`alert alert-${feedback.type} py-2 small`}>{feedback.msg}</div>}

      <div className="row g-4">
        {/* Left Column: Issue Body, Attachments & Comments */}
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <div>
                <span className="text-muted small">Issue #{issue.id}</span>
                <h4 className="fw-bold mb-1">{issue.title}</h4>
              </div>
              <div className="d-flex gap-2">
                <PriorityBadge priority={issue.priority} />
                <StatusBadge status={issue.status} />
              </div>
            </div>

            <p className="mb-4" style={{ whiteSpace: 'pre-wrap' }}>{issue.description}</p>

            {issue.resolutionNotes && (
              <div className="alert alert-success mb-3">
                <div className="fw-bold small mb-1"><i className="bi bi-check-circle me-1"></i>Resolution Notes</div>
                <div>{issue.resolutionNotes}</div>
              </div>
            )}

            <div className="row small text-muted border-top pt-3 g-2">
              <div className="col-sm-4"><strong>Reporter:</strong> {issue.createdByName}</div>
              <div className="col-sm-4"><strong>Assigned To:</strong> {issue.assignedToName || 'Unassigned'}</div>
              <div className="col-sm-4"><strong>Category:</strong> {issue.categoryName}</div>
              <div className="col-sm-4"><strong>Department:</strong> {issue.departmentName || 'N/A'}</div>
              <div className="col-sm-4"><strong>Created:</strong> {new Date(issue.createdAt).toLocaleString()}</div>
              {issue.resolvedAt && <div className="col-sm-4"><strong>Resolved:</strong> {new Date(issue.resolvedAt).toLocaleString()}</div>}
            </div>
          </div>

          {/* Attachments */}
          <div className="card shadow-sm border-0 p-4 mb-4">
            <h6 className="fw-bold mb-3"><i className="bi bi-paperclip me-1"></i>Attachments ({attachments.length})</h6>
            {attachments.length > 0 && (
              <ul className="list-group mb-3">
                {attachments.map((att) => (
                  <li key={att.id} className="list-group-item d-flex justify-content-between align-items-center">
                    <div className="small">
                      <div className="fw-semibold">{att.fileName}</div>
                      <div className="text-muted">
                        {(att.fileSize / 1024).toFixed(1)} KB • Uploaded by {att.uploadedByName}
                      </div>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => issueService.downloadAttachment(att.id, att.fileName)}
                    >
                      <i className="bi bi-download me-1"></i>Download
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleUpload} className="d-flex gap-2">
              <input type="file" className="form-control form-control-sm" onChange={(e) => setUploadFile(e.target.files[0] || null)} required />
              <button className="btn btn-sm btn-outline-dark text-nowrap">Upload File</button>
            </form>
          </div>

          {/* Comments */}
          <div className="card shadow-sm border-0 p-4">
            <h6 className="fw-bold mb-3"><i className="bi bi-chat-dots me-1"></i>Comments ({comments.length})</h6>
            <div className="mb-3">
              {comments.length === 0 ? (
                <p className="text-muted small">No comments yet. Start the conversation below.</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="border rounded p-3 mb-2 bg-light">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>
                        <strong>{c.userName}</strong> <span className="badge bg-secondary ms-1">{c.userRole}</span>
                      </span>
                      <span className="text-muted">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="small" style={{ whiteSpace: 'pre-wrap' }}>{c.content}</div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleComment}>
              <div className="mb-2">
                <textarea
                  rows="2"
                  className="form-control form-control-sm"
                  placeholder="Write a comment or update..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />
              </div>
              <button className="btn btn-primary btn-sm">Post Comment</button>
            </form>
          </div>
        </div>

        {/* Right Column: Role Actions & Audit History */}
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 p-3 mb-4">
            <h6 className="fw-bold mb-3">Workflow Actions</h6>

            {/* ADMIN CONTROLS */}
            {user?.role === 'ADMIN' && (
              <>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Assign Developer</label>
                  <div className="input-group input-group-sm">
                    <select className="form-select" value={selectedDev} onChange={(e) => setSelectedDev(e.target.value)}>
                      <option value="">-- Select Developer --</option>
                      {developers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.fullName} ({d.activeAssignedIssues} active)
                        </option>
                      ))}
                    </select>
                    <button
                      className="btn btn-primary"
                      disabled={!selectedDev}
                      onClick={() => runAction(() => issueService.assign(id, Number(selectedDev)), 'Developer assigned.')}
                    >
                      Assign
                    </button>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Change Priority</label>
                  <select
                    className="form-select form-select-sm"
                    value={issue.priority}
                    onChange={(e) => runAction(() => issueService.updatePriority(id, e.target.value), 'Priority updated.')}
                  >
                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>

                {issue.status !== 'CLOSED' && (
                  <button
                    className="btn btn-outline-secondary btn-sm w-100 mb-2"
                    onClick={() => runAction(() => issueService.updateStatus(id, 'CLOSED', null), 'Issue closed.')}
                  >
                    Close Issue
                  </button>
                )}
              </>
            )}

            {/* DEVELOPER CONTROLS */}
            {user?.role === 'DEVELOPER' && (
              <>
                {(issue.status === 'ASSIGNED' || issue.status === 'REOPENED') && (
                  <div className="mb-3">
                    <button
                      className="btn btn-success btn-sm w-100 mb-2"
                      onClick={() => runAction(() => issueService.accept(id), 'Assignment accepted! Status is now IN_PROGRESS.')}
                    >
                      <i className="bi bi-play-circle me-1"></i>Accept &amp; Start Work
                    </button>

                    <div className="border-top pt-2 mt-2">
                      <input
                        type="text"
                        className="form-control form-control-sm mb-2"
                        placeholder="Optional rejection reason..."
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                      />
                      <button
                        className="btn btn-outline-danger btn-sm w-100"
                        onClick={() => runAction(() => issueService.reject(id, reasonText), 'Assignment rejected and returned to OPEN.')}
                      >
                        Reject Assignment
                      </button>
                    </div>
                  </div>
                )}

                {issue.status === 'IN_PROGRESS' && (
                  <div className="mb-2">
                    <label className="form-label small fw-semibold">Resolution Notes</label>
                    <textarea
                      rows="3"
                      className="form-control form-control-sm mb-2"
                      placeholder="Explain how the issue was fixed..."
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                    />
                    <button
                      className="btn btn-success btn-sm w-100"
                      disabled={!resolutionNotes.trim()}
                      onClick={() => runAction(() => issueService.updateStatus(id, 'RESOLVED', resolutionNotes), 'Issue marked as RESOLVED.')}
                    >
                      <i className="bi bi-check2-circle me-1"></i>Mark as Resolved
                    </button>
                  </div>
                )}
              </>
            )}

            {/* EMPLOYEE CONTROLS */}
            {user?.role === 'EMPLOYEE' && (
              <>
                {issue.status === 'RESOLVED' && (
                  <button
                    className="btn btn-success btn-sm w-100 mb-2"
                    onClick={() => runAction(() => issueService.updateStatus(id, 'CLOSED', null), 'Issue confirmed and CLOSED.')}
                  >
                    <i className="bi bi-check-all me-1"></i>Confirm Fix &amp; Close
                  </button>
                )}

                {(issue.status === 'RESOLVED' || issue.status === 'CLOSED') && (
                  <div className="border-top pt-2 mt-2">
                    <input
                      type="text"
                      className="form-control form-control-sm mb-2"
                      placeholder="Why are you reopening this issue?"
                      value={reasonText}
                      onChange={(e) => setReasonText(e.target.value)}
                    />
                    <button
                      className="btn btn-outline-danger btn-sm w-100"
                      onClick={() => runAction(() => issueService.reopen(id, reasonText), 'Issue reopened.')}
                    >
                      <i className="bi bi-arrow-counterclockwise me-1"></i>Reopen Issue
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Audit History */}
          <div className="card shadow-sm border-0 p-3">
            <h6 className="fw-bold mb-3"><i className="bi bi-clock-history me-1"></i>Audit History</h6>
            {history.length === 0 ? (
              <p className="small text-muted mb-0">No history logged yet.</p>
            ) : (
              <ul className="list-unstyled small mb-0">
                {history.map((h) => (
                  <li key={h.id} className="border-start border-2 border-primary ps-3 pb-3">
                    <div className="fw-semibold">{h.fieldChanged}</div>
                    <div className="text-muted">
                      {h.oldValue ? `${h.oldValue} → ` : ''}<strong>{h.newValue}</strong>
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      by {h.changedByName} • {new Date(h.changedAt).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}