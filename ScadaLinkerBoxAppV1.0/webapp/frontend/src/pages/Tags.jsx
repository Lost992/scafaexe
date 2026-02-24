import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { tagsAPI } from '../api/api'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import TextInput from '../components/Inputs/TextInput'
import LocalIcon from '../components/LocalIcon'

export default function Tags() {
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [selectAll, setSelectAll] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingTag, setEditingTag] = useState(null)
  const [formData, setFormData] = useState({
    tag_no: '',
    tag_install: '',
    tag_unit: '',
    tag: '',
    tag_name: '',
    tag_description: '',
    tag_scada_item_rep: '',
    tag_item_type: '',
    tag_value_format: '',
    is_active: false,
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    loadTags()
  }, [searchQuery])

  const loadTags = async () => {
    try {
      setLoading(true)
      const response = await tagsAPI.getAll()
      const tagsData = Array.isArray(response.data) ? response.data : (response.data?.data || [])
      
      // Filter by search query
      const filteredTags = searchQuery
        ? tagsData.filter(tag =>
            tag.tag_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tag.tag_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tag.tag?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : tagsData
      
      setTags(filteredTags)
    } catch (error) {
      console.error('Error loading tags:', error)
      toast.error('Failed to load tags')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (tag = null) => {
    if (tag) {
      setEditingTag(tag)
      setFormData({
        tag_no: tag.tag_no || '',
        tag_install: tag.tag_install || '',
        tag_unit: tag.tag_unit || '',
        tag: tag.tag || '',
        tag_name: tag.tag_name || '',
        tag_description: tag.tag_description || '',
        tag_scada_item_rep: tag.tag_scada_item_rep || '',
        tag_item_type: tag.tag_item_type || '',
        tag_value_format: tag.tag_value_format || '',
        is_active: tag.is_active || false,
      })
    } else {
      setEditingTag(null)
      setFormData({
        tag_no: '',
        tag_install: '',
        tag_unit: '',
        tag: '',
        tag_name: '',
        tag_description: '',
        tag_scada_item_rep: '',
        tag_item_type: '',
        tag_value_format: '',
        is_active: false,
      })
    }
    setErrors({})
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingTag(null)
    setErrors({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    
    try {
      if (editingTag) {
        await tagsAPI.update(editingTag.id, formData)
        toast.success('Tag updated successfully')
      } else {
        await tagsAPI.create(formData)
        toast.success('Tag created successfully')
      }
      handleCloseModal()
      loadTags()
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.detail || error.message || 'Failed to save tag'
      toast.error(errorMessage)
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors)
      }
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this tag?')) return

    try {
      await tagsAPI.delete(id)
      toast.success('Tag deleted successfully')
      loadTags()
    } catch (error) {
      toast.error('Failed to delete tag')
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedTags.length) return
    if (!window.confirm(`Are you sure you want to delete ${selectedTags.length} tags?`)) return

    try {
      // Delete tags one by one (API doesn't have bulk delete for tags)
      await Promise.all(selectedTags.map(id => tagsAPI.delete(id)))
      toast.success('Tags deleted successfully')
      setSelectedTags([])
      setSelectAll(false)
      loadTags()
    } catch (error) {
      toast.error('Failed to delete tags')
    }
  }

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedTags([])
    } else {
      setSelectedTags(tags.map(t => t.id))
    }
    setSelectAll(!selectAll)
  }

  const toggleSelectTag = (id) => {
    if (selectedTags.includes(id)) {
      setSelectedTags(selectedTags.filter(tid => tid !== id))
    } else {
      setSelectedTags([...selectedTags, id])
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">Tag Management</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-pink-bg">
                  <LocalIcon icon="ion:pricetags-outline" width="16" height="16" />
                </span>
                Tags
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              <div className="dataTables_heading">
                <div className="dataTables_heading_left">
                  {selectedTags.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="btn btn-danger btn-sm"
                    >
                      Delete Selected ({selectedTags.length})
                    </button>
                  )}
                </div>
                <div className="dataTables_heading_right">
                  <div className="dataTables_filter">
                    <input
                      type="search"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button className="dataTables_filter_btn">
                      <Icon icon="ion:search" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleOpenModal()}
                    className="btn btn-success btn-sm yoo-table-btn1"
                  >
                    <span className="yoo-add">+</span> Add New Tag
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <div className="container-fluid">
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            checked={selectAll}
                            onChange={toggleSelectAll}
                          />
                        </th>
                        <th>ID</th>
                        <th>Tag No</th>
                        <th>Install</th>
                        <th>Unit</th>
                        <th>Tag</th>
                        <th>Tag Name</th>
                        <th>Description</th>
                        <th>SCADA Item</th>
                        <th>Type</th>
                        <th>Format</th>
                        <th>Active</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tags.length === 0 ? (
                        <tr>
                          <td colSpan="13" className="text-center py-5">
                            No tags found
                          </td>
                        </tr>
                      ) : (
                        tags.map((tag) => (
                          <tr key={tag.id}>
                            <td>
                              <input
                                type="checkbox"
                                checked={selectedTags.includes(tag.id)}
                                onChange={() => toggleSelectTag(tag.id)}
                              />
                            </td>
                            <td>{tag.id}</td>
                            <td>{tag.tag_no}</td>
                            <td>{tag.tag_install}</td>
                            <td>{tag.tag_unit}</td>
                            <td>{tag.tag}</td>
                            <td>{tag.tag_name}</td>
                            <td>{tag.tag_description || ''}</td>
                            <td>{tag.tag_scada_item_rep}</td>
                            <td>{tag.tag_item_type}</td>
                            <td>{tag.tag_value_format}</td>
                            <td>
                              {tag.is_active ? (
                                <span className="badge bg-success">Active</span>
                              ) : (
                                <span className="badge bg-secondary">Inactive</span>
                              )}
                            </td>
                            <td>
                              <div className="d-flex" style={{ gap: '5px' }}>
                                <button
                                  onClick={() => handleOpenModal(tag)}
                                  className="badge badge-primary"
                                >
                                  <Icon icon="ion:create-outline" width="16" height="16" />
                                </button>
                                <button
                                  onClick={() => handleDelete(tag.id)}
                                  className="badge badge-danger"
                                >
                                  <Icon icon="ion:trash-outline" width="16" height="16" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tag Modal */}
      {showModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingTag ? 'Edit Tag' : 'Add New Tag'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Tag No *"
                        type="text"
                        id="tag_no"
                        name="tag_no"
                        value={formData.tag_no}
                        onChange={handleChange}
                        error={errors.tag_no}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Tag Install *"
                        type="text"
                        id="tag_install"
                        name="tag_install"
                        value={formData.tag_install}
                        onChange={handleChange}
                        error={errors.tag_install}
                        required
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Tag Unit *"
                        type="text"
                        id="tag_unit"
                        name="tag_unit"
                        value={formData.tag_unit}
                        onChange={handleChange}
                        error={errors.tag_unit}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Tag *"
                        type="text"
                        id="tag"
                        name="tag"
                        value={formData.tag}
                        onChange={handleChange}
                        error={errors.tag}
                        required
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Tag Name *"
                        type="text"
                        id="tag_name"
                        name="tag_name"
                        value={formData.tag_name}
                        onChange={handleChange}
                        error={errors.tag_name}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="SCADA Item Rep *"
                        type="text"
                        id="tag_scada_item_rep"
                        name="tag_scada_item_rep"
                        value={formData.tag_scada_item_rep}
                        onChange={handleChange}
                        error={errors.tag_scada_item_rep}
                        required
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Item Type *"
                        type="text"
                        id="tag_item_type"
                        name="tag_item_type"
                        value={formData.tag_item_type}
                        onChange={handleChange}
                        error={errors.tag_item_type}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Value Format *"
                        type="text"
                        id="tag_value_format"
                        name="tag_value_format"
                        value={formData.tag_value_format}
                        onChange={handleChange}
                        error={errors.tag_value_format}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <TextInput
                      title="Description"
                      type="text"
                      id="tag_description"
                      name="tag_description"
                      value={formData.tag_description}
                      onChange={handleChange}
                      error={errors.tag_description}
                    />
                  </div>
                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="is_active"
                        name="is_active"
                        checked={formData.is_active}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="is_active">
                        Active
                      </label>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseModal}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingTag ? 'Update' : 'Create'} Tag
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
